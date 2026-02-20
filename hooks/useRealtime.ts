import { useEffect, useRef } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import { useLocationStore } from '@/store/locationStore';
import { useMeetupStore } from '@/store/meetupStore';
import { UserLocation, LocationStatus } from '@/types/location';
import { Meetup } from '@/types/meetup';
import { RallyResponse } from '@/types/meetup';

interface UseRealtimeOptions {
  tripId: string;
  enabled?: boolean;
}

export function useRealtime({ tripId, enabled = true }: UseRealtimeOptions) {
  const { setUserLocation, removeUserLocation, clearAllLocations } = useLocationStore();
  const { addMeetup, updateMeetup, removeMeetup, addRallyResponse } = useMeetupStore();
  const channelRef = useRef<RealtimeChannel | null>(null);
  const previousTripIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !tripId) {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
        channelRef.current = null;
      }
      // Clear locations when disabled
      if (previousTripIdRef.current) {
        const { userLocations } = useLocationStore.getState();
        // Remove locations from the previous trip
        Array.from(userLocations.entries()).forEach(([userId, location]) => {
          if (location.trip_id === previousTripIdRef.current) {
            removeUserLocation(userId);
          }
        });
        previousTripIdRef.current = null;
      }
      return;
    }

    // Clear locations from previous trip when switching trips
    if (previousTripIdRef.current && previousTripIdRef.current !== tripId) {
      console.log('[useRealtime] Clearing locations from previous trip:', previousTripIdRef.current);
      const { userLocations } = useLocationStore.getState();
      Array.from(userLocations.entries()).forEach(([userId, location]) => {
        if (location.trip_id === previousTripIdRef.current) {
          removeUserLocation(userId);
        }
      });
    }
    previousTripIdRef.current = tripId;

    // Fetch existing user locations for this trip
    const fetchInitialLocations = async () => {
      try {
        console.log('[useRealtime] Fetching initial locations for trip:', tripId);
        const { data, error } = await supabase
          .from('user_locations')
          .select('*')
          .eq('trip_id', tripId);

        if (error) {
          console.error('[useRealtime] Error fetching initial locations:', error);
          return;
        }

        console.log('[useRealtime] Fetched locations:', data?.length || 0, data);
        if (data && data.length > 0) {
          data.forEach((location) => {
            console.log('[useRealtime] Setting location for user:', location.user_id);
            setUserLocation(location.user_id, location as UserLocation);
          });
        } else {
          console.log('[useRealtime] No existing locations found for trip');
        }
      } catch (error) {
        console.error('[useRealtime] Error fetching initial locations:', error);
      }
    };

    fetchInitialLocations();

    // Subscribe to user locations
    const locationsChannel = supabase
      .channel(`trip_locations:${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_locations',
          filter: `trip_id=eq.${tripId}`,
        },
        (payload) => {
          console.log('[useRealtime] Location update:', payload.eventType, payload.new || payload.old);
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const location = payload.new as UserLocation;
            console.log('[useRealtime] Setting location for user:', location.user_id);
            setUserLocation(location.user_id, location);
          } else if (payload.eventType === 'DELETE') {
            const location = payload.old as UserLocation;
            console.log('[useRealtime] Removing location for user:', location.user_id);
            removeUserLocation(location.user_id);
          }
        }
      )
      .subscribe();

    // Subscribe to meetups
    const meetupsChannel = supabase
      .channel(`trip_meetups:${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'meetups',
          filter: `trip_id=eq.${tripId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const meetup = payload.new as Meetup;
            addMeetup(meetup);
          } else if (payload.eventType === 'UPDATE') {
            const meetup = payload.new as Meetup;
            updateMeetup(meetup.id, meetup);
          } else if (payload.eventType === 'DELETE') {
            const meetup = payload.old as Meetup;
            removeMeetup(meetup.id);
          }
        }
      )
      .subscribe();

    // Subscribe to rally responses
    const rallyChannel = supabase
      .channel(`trip_rally:${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rally_responses',
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const response = payload.new as RallyResponse;
            // Get meetup_id from the response
            const meetupId = response.meetup_id;
            addRallyResponse(meetupId, response);
          }
        }
      )
      .subscribe();

    channelRef.current = locationsChannel as RealtimeChannel;

    return () => {
      locationsChannel.unsubscribe();
      meetupsChannel.unsubscribe();
      rallyChannel.unsubscribe();
    };
  }, [enabled, tripId, setUserLocation, removeUserLocation, addMeetup, updateMeetup, removeMeetup, addRallyResponse]);
}
