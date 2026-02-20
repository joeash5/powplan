import React from 'react';
import Mapbox from '@rnmapbox/maps';
import { UserLocation } from '@/types/location';
import UserLocationMarker, { getInitialsFromUserId, getInitialsFromName } from '@/components/map/UserLocationMarker';

interface MemberMarkerProps {
  userId: string;
  location: UserLocation;
  /** Display name from profile (for callout/title if supported) */
  displayName?: string | null;
  /** Optional display initials (from name or userId) */
  initials?: string;
  /** Avatar URL from profile (for map icon) */
  avatarUrl?: string | null;
}

export default function MemberMarker({ userId, location, displayName, initials, avatarUrl }: MemberMarkerProps) {
  const displayInitials = initials ?? getInitialsFromName(displayName ?? undefined) ?? getInitialsFromUserId(userId);
  return (
    <Mapbox.PointAnnotation
      id={userId}
      coordinate={[location.longitude, location.latitude]}
      anchor={{ x: 0.5, y: 0.5 }}
    >
      <UserLocationMarker initials={displayInitials} avatarUrl={avatarUrl} />
    </Mapbox.PointAnnotation>
  );
}
