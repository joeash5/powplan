import { useEffect } from 'react';
import { useTripStore } from '@/store/tripStore';
import { Trip } from '@/types/trip';

export function useTrip(tripId: string | null) {
  const { currentTrip, fetchTripMembers, setCurrentTrip } = useTripStore();

  useEffect(() => {
    if (tripId && (!currentTrip || currentTrip.id !== tripId)) {
      // Fetch trip details and members
      fetchTripMembers(tripId);
      // TODO: Fetch full trip details from Supabase
    }
  }, [tripId, currentTrip, fetchTripMembers]);

  return {
    trip: currentTrip,
    isLoading: false, // TODO: Add loading state to store
  };
}
