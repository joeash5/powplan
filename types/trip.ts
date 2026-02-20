export type TripMemberRole = 'creator' | 'member';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Trip {
  id: string;
  name: string;
  location: string;
  location_latitude: number | null;
  location_longitude: number | null;
  start_date: string;
  end_date: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  expected_group_size: number;
  payment_status: PaymentStatus;
  payment_intent_id: string | null;
  payment_amount: number | null;
  payment_currency: string | null;
  payment_completed_at: string | null;
  discount_code: string | null;
  discount_amount: number | null;
  discount_percentage: number | null;
  final_amount: number | null;
  can_create: boolean;
}

export interface TripMember {
  id: string;
  trip_id: string;
  user_id: string;
  joined_at: string;
  role: TripMemberRole;
  /** When true, this member has agreed to share location with the group (default false if column missing) */
  location_sharing_enabled?: boolean;
  /** Display name from profiles (merged when fetching members); used for map labels */
  display_name?: string | null;
  /** Avatar URL from profiles (merged when fetching members); used for map icons */
  avatar_url?: string | null;
}

export interface TripWithMembers extends Trip {
  members?: TripMember[];
}
