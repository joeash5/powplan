import { supabase } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

/**
 * Derive display name from auth user (Google/OAuth metadata or email).
 */
export function getDisplayNameFromUser(user: User | null): string | null {
  if (!user) return null;
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const name =
    (meta?.full_name as string) ??
    (meta?.name as string) ??
    (meta?.user_name as string) ??
    null;
  if (name && typeof name === 'string' && name.trim()) return name.trim();
  const email = user.email;
  if (email && typeof email === 'string') {
    const local = email.split('@')[0];
    if (local) return local;
  }
  return null;
}

/**
 * Upsert current user's profile from auth metadata so others can see display name on map.
 */
export async function upsertCurrentUserProfile(user: User | null): Promise<void> {
  if (!user?.id) return;
  const display_name = getDisplayNameFromUser(user);
  const { error } = await supabase.from('profiles').upsert(
    {
      user_id: user.id,
      display_name: display_name ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (error) {
    console.warn('Failed to upsert profile:', error.message);
  }
}

/**
 * Upload avatar image to Supabase storage and update profile.
 * @param userId - User ID
 * @param imageUri - Local file URI from image picker
 * @returns Public URL of uploaded avatar or null if failed
 */
export async function uploadAvatar(userId: string, imageUri: string): Promise<string | null> {
  try {
    // Use expo-file-system to read the file for React Native compatibility
    const FileSystem = require('expo-file-system');
    
    // Read file info to get size
    const fileInfo = await FileSystem.getInfoAsync(imageUri);
    if (!fileInfo.exists) {
      console.error('[uploadAvatar] File does not exist:', imageUri);
      return null;
    }
    
    console.log('[uploadAvatar] File info:', fileInfo);
    
    // Read file as base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    if (!base64 || base64.length === 0) {
      console.error('[uploadAvatar] Failed to read file - empty base64');
      return null;
    }
    
    console.log('[uploadAvatar] Read base64, length:', base64.length);
    
    // Convert base64 to Uint8Array for Supabase
    // Use a base64 decoder that works in React Native
    let byteArray: Uint8Array;
    try {
      // Try using atob if available (browser/Web)
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      byteArray = new Uint8Array(byteNumbers);
    } catch (atobError) {
      // Fallback: Use Buffer if available (Node.js polyfill in React Native)
      try {
        const Buffer = require('buffer').Buffer;
        byteArray = new Uint8Array(Buffer.from(base64, 'base64'));
      } catch (bufferError) {
        console.error('[uploadAvatar] Failed to decode base64:', atobError, bufferError);
        return null;
      }
    }
    
    // Generate filename: userId/avatar.jpg
    const fileExt = imageUri.split('.').pop() || 'jpg';
    const fileName = `${userId}/avatar.${fileExt}`;
    
    // Determine content type
    const contentType = fileExt === 'png' ? 'image/png' : 
                       fileExt === 'webp' ? 'image/webp' : 'image/jpeg';
    
    // Create Blob from Uint8Array (required by Supabase Storage)
    // In React Native, Blob might not be available, so we'll use FormData as fallback
    let uploadData: Blob | Uint8Array;
    try {
      uploadData = new Blob([byteArray], { type: contentType });
      console.log('[uploadAvatar] Created Blob, size:', uploadData.size, 'bytes');
    } catch (blobError) {
      // Fallback to Uint8Array if Blob is not available
      console.warn('[uploadAvatar] Blob not available, using Uint8Array:', blobError);
      uploadData = byteArray;
    }
    
    console.log('[uploadAvatar] Uploading file:', fileName, 'Size:', byteArray.length, 'bytes', 'Type:', contentType);
    console.log('[uploadAvatar] Upload data type:', uploadData instanceof Blob ? 'Blob' : 'Uint8Array', 'Size:', uploadData instanceof Blob ? uploadData.size : byteArray.length);
    
    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, uploadData, {
        contentType,
        upsert: true, // Replace existing avatar
      });

    if (error) {
      console.error('[uploadAvatar] Error uploading avatar:', error);
      console.error('[uploadAvatar] Error details:', JSON.stringify(error, null, 2));
      if (error.message?.includes('Bucket not found') || error.message?.includes('not found')) {
        throw new Error('Storage bucket "avatars" not found. Please create it in Supabase Dashboard > Storage > New bucket (name: "avatars", public: true)');
      }
      return null;
    }
    
    console.log('[uploadAvatar] Upload successful, data:', data);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    const publicUrl = urlData.publicUrl;

    // Update profile with avatar URL
    const { error: updateError } = await supabase
      .from('profiles')
      .upsert(
        {
          user_id: userId,
          avatar_url: publicUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (updateError) {
      console.error('Error updating profile with avatar URL:', updateError);
      return null;
    }

    return publicUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return null;
  }
}

/**
 * Delete avatar image from Supabase storage and update profile.
 */
export async function deleteAvatar(userId: string): Promise<void> {
  try {
    // Delete from storage (try common extensions)
    const extensions = ['jpg', 'jpeg', 'png', 'webp'];
    for (const ext of extensions) {
      const fileName = `${userId}/avatar.${ext}`;
      await supabase.storage.from('avatars').remove([fileName]);
    }

    // Update profile to remove avatar URL
    await supabase
      .from('profiles')
      .upsert(
        {
          user_id: userId,
          avatar_url: null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
  } catch (error) {
    console.error('Error deleting avatar:', error);
  }
}
