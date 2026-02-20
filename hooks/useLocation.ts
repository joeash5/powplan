import { useEffect, useRef } from 'react';
import LocationTracker from '@/lib/location/tracker';
import { useLocationStore } from '@/store/locationStore';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase/client';
import { UserLocation } from '@/types/location';

interface UseLocationOptions {
  tripId: string;
  enabled?: boolean;
}

export function useLocation({ tripId, enabled = true }: UseLocationOptions) {
  const { user } = useAuthStore();
  const { setCurrentLocation, setUserLocation, setTracking } = useLocationStore();
  const trackerRef = useRef<LocationTracker | null>(null);

  useEffect(() => {
    console.log('[useLocation] Effect triggered:', { enabled, userId: user?.id, tripId });
    if (!enabled || !user || !tripId) {
      console.log('[useLocation] Not starting tracking:', { enabled, hasUser: !!user, hasTripId: !!tripId });
      if (trackerRef.current) {
        trackerRef.current.stopTracking();
        setTracking(false);
      }
      return;
    }

    console.log('[useLocation] Starting location tracking');

    // If we already have a current location (e.g. from permission flow), show self on map immediately
    const { currentLocation: existing } = useLocationStore.getState();
    if (existing) {
      const now = new Date().toISOString();
      setUserLocation(user.id, {
        id: `local-${user.id}`,
        user_id: user.id,
        trip_id: tripId,
        latitude: existing.latitude,
        longitude: existing.longitude,
        accuracy: 0,
        heading: null,
        speed: null,
        status: 'moving',
        timestamp: now,
        updated_at: now,
      });
    }

    const tracker = new LocationTracker({
      onLocationUpdate: async (update) => {
        console.log('[useLocation] Location update received:', {
          latitude: update.latitude,
          longitude: update.longitude,
          accuracy: update.accuracy
        });
        const now = new Date().toISOString();
        // Update local state
        setCurrentLocation({
          latitude: update.latitude,
          longitude: update.longitude,
        });

        const locationData: Omit<UserLocation, 'id' | 'updated_at'> = {
          user_id: user.id,
          trip_id: tripId,
          latitude: update.latitude,
          longitude: update.longitude,
          accuracy: update.accuracy,
          heading: update.heading,
          speed: update.speed,
          status: update.status,
          timestamp: update.timestamp.toISOString(),
        };

        // Show current user on map immediately (map reads from userLocations)
        console.log('[useLocation] Setting user location in store:', user.id);
        setUserLocation(user.id, {
          ...locationData,
          id: `local-${user.id}`,
          updated_at: now,
        });

        // Send to Supabase
        try {
          const { error } = await supabase.from('user_locations').upsert(
            {
              ...locationData,
              updated_at: now,
            },
            {
              onConflict: 'user_id,trip_id',
            }
          );
          if (error) {
            console.error('[useLocation] Error updating location in Supabase:', error);
          } else {
            console.log('[useLocation] Location saved to Supabase successfully');
          }
        } catch (error) {
          console.error('[useLocation] Error updating location:', error);
        }
      },
      onError: (error) => {
        console.error('[useLocation] Location tracking error:', error);
      },
    });

    trackerRef.current = tracker;
    tracker.startTracking()
      .then(() => {
        console.log('[useLocation] Location tracking started successfully');
        setTracking(true);
      })
      .catch((error) => {
        console.error('[useLocation] Failed to start location tracking:', error);
        setTracking(false);
      });

    return () => {
      tracker.stopTracking();
      setTracking(false);
    };
  }, [enabled, user, tripId, setCurrentLocation, setUserLocation, setTracking]);
}
