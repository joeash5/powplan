import { supabase } from '@/lib/supabase/client';

export interface DiscountResult {
  valid: boolean;
  discount_amount: number;
  discount_percentage: number | null;
  final_amount: number;
  error?: string;
}

/**
 * Validate a discount code and compute discount for a given amount.
 * Fetches from discount_codes table (RLS allows read for active codes).
 */
export async function validateDiscountCode(
  code: string,
  originalAmount: number
): Promise<DiscountResult> {
  const normalizedCode = code.trim().toUpperCase();
  if (!normalizedCode) {
    return {
      valid: false,
      discount_amount: 0,
      discount_percentage: null,
      final_amount: originalAmount,
      error: 'Please enter a code',
    };
  }

  try {
    const { data, error } = await supabase
      .from('discount_codes')
      .select('id, code, discount_type, discount_value, max_uses, current_uses, is_active, valid_from, valid_until')
      .eq('code', normalizedCode)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.error('Discount validation error:', error);
      return {
        valid: false,
        discount_amount: 0,
        discount_percentage: null,
        final_amount: originalAmount,
        error: 'Could not validate code',
      };
    }

    if (!data) {
      return {
        valid: false,
        discount_amount: 0,
        discount_percentage: null,
        final_amount: originalAmount,
        error: 'Invalid or expired code',
      };
    }

    const now = new Date().toISOString();
    if (new Date(data.valid_from) > new Date(now)) {
      return {
        valid: false,
        discount_amount: 0,
        discount_percentage: null,
        final_amount: originalAmount,
        error: 'Code not yet valid',
      };
    }
    if (data.valid_until && new Date(data.valid_until) < new Date(now)) {
      return {
        valid: false,
        discount_amount: 0,
        discount_percentage: null,
        final_amount: originalAmount,
        error: 'Code has expired',
      };
    }
    if (data.max_uses != null && data.current_uses >= data.max_uses) {
      return {
        valid: false,
        discount_amount: 0,
        discount_percentage: null,
        final_amount: originalAmount,
        error: 'Code has reached maximum uses',
      };
    }

    let discountAmount: number;
    let discountPercentage: number | null = null;

    if (data.discount_type === 'percentage') {
      discountPercentage = Number(data.discount_value);
      discountAmount = Math.round((originalAmount * discountPercentage) / 100 * 100) / 100;
    } else {
      discountAmount = Math.min(Number(data.discount_value), originalAmount);
    }

    const finalAmount = Math.max(0, Math.round((originalAmount - discountAmount) * 100) / 100);

    return {
      valid: true,
      discount_amount: discountAmount,
      discount_percentage: discountPercentage,
      final_amount: finalAmount,
    };
  } catch (e) {
    console.error('validateDiscountCode:', e);
    return {
      valid: false,
      discount_amount: 0,
      discount_percentage: null,
      final_amount: originalAmount,
      error: 'Could not validate code',
    };
  }
}
