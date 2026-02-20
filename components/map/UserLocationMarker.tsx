import React from 'react';
import { View, StyleSheet, Text, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '@/constants/theme';

/**
 * Get 2-letter initials from a display name (e.g. "Joe Smith" -> "JS", "Joe" -> "JO").
 */
export function getInitialsFromName(displayName: string | null | undefined): string | null {
  if (!displayName || typeof displayName !== 'string') return null;
  const trimmed = displayName.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const a = parts[0].charAt(0);
    const b = parts[parts.length - 1].charAt(0);
    return (a + b).toUpperCase().slice(0, 2);
  }
  return trimmed.slice(0, 2).toUpperCase();
}

/**
 * Get 2-letter initials from a user id (fallback when no display name).
 * Uses first 2 chars of the id for a stable placeholder.
 */
export function getInitialsFromUserId(userId: string): string {
  if (!userId || userId.length < 2) return '?';
  const clean = userId.replace(/-/g, '').toUpperCase();
  return clean.slice(0, 2);
}

interface UserLocationMarkerProps {
  /** 2-letter initials or short label (fallback if no avatar) */
  initials: string;
  /** Optional: avatar image URL to display instead of initials */
  avatarUrl?: string | null;
  /** Optional: primary color for the marker (default theme.primary) */
  color?: string;
}

/**
 * Track-style marker content: small track/location icon + avatar or initials.
 * Used inside Mapbox PointAnnotation or react-native-maps Marker.
 */
export default function UserLocationMarker({ 
  initials, 
  avatarUrl, 
  color = theme.colors.primary 
}: UserLocationMarkerProps) {
  // Debug logging
  if (avatarUrl) {
    console.log('[UserLocationMarker] Rendering avatar:', avatarUrl, 'for initials:', initials);
  }
  
  return (
    <View style={[styles.wrapper, { borderColor: color }]}>
      <Ionicons name="navigate" size={14} color={color} style={styles.icon} />
      <View style={[styles.initialsBox, { backgroundColor: color }]}>
        {avatarUrl ? (
          <Image 
            source={{ uri: avatarUrl }} 
            style={styles.avatar}
            onError={(error) => {
              console.error('[UserLocationMarker] Error loading avatar:', avatarUrl, error);
            }}
            onLoad={() => {
              console.log('[UserLocationMarker] Avatar loaded successfully:', avatarUrl);
            }}
          />
        ) : (
          <Text style={styles.initials} numberOfLines={1}>
            {initials}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    padding: 2,
  },
  icon: {
    marginBottom: 2,
  },
  initialsBox: {
    minWidth: 20,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    overflow: 'hidden',
  },
  initials: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
});
