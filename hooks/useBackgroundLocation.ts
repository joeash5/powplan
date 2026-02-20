import { useEffect } from 'react';
import { useTripStore } from '@/store/tripStore';
import { useAuthStore } from '@/store/authStore';
import { startBackgroundLocation, stopBackgroundLocation } from '@/lib/location/background';
import { isTripActive } from '@/lib/utils/date';
import { supabase } from '@/lib/supabase/client';
import { UserLocation } from '@/types/location';
import * as Location from 'expo-location';

export function useBackgroundLocation() {
  const { currentTrip, myLocationSharingEnabled } = useTripStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!currentTrip || !user) {
      stopBackgroundLocation().catch(() => {});
      return;
    }

    // Only run background location when user has agreed to share location with the group
    if (myLocationSharingEnabled !== true) {
      stopBackgroundLocation().catch(() => {});
      return;
    }

    const active = isTripActive(currentTrip.start_date, currentTrip.end_date);

    if (active) {
      // Start background location tracking
      startBackgroundLocation().catch((error) => {
        // Silently handle errors in Expo Go where background tasks aren't available
        if (error?.message?.includes('not found') || error?.message?.includes('not available')) {
          console.warn('Background location not available (expected in Expo Go):', error.message);
        } else {
          console.error('Failed to start background location:', error);
        }
      });

      // Set up background location handler
      const handleBackgroundLocation = async (location: Location.LocationObject) => {
        try {
          const locationData: Omit<UserLocation, 'id' | 'updated_at'> = {
            user_id: user.id,
            trip_id: currentTrip.id,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy || 0,
            heading: location.coords.heading || null,
            speed: location.coords.speed || null,
            status: 'moving', // Will be inferred on server or next update
            timestamp: new Date(location.timestamp).toISOString(),
          };

          await supabase.from('user_locations').upsert(
            {
              ...locationData,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'user_id,trip_id',
            }
          );
        } catch (error) {
          console.error('Error updating background location:', error);
        }
      };
    } else {
      // Stop background tracking when trip is not active
      stopBackgroundLocation().catch(() => {});
    }

    return () => {
      stopBackgroundLocation().catch(() => {});
    };
  }, [currentTrip, user, myLocationSharingEnabled]);
}
