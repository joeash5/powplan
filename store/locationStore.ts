import { create } from 'zustand';
import { UserLocation, LocationCoordinates } from '@/types/location';

interface LocationState {
  currentLocation: LocationCoordinates | null;
  userLocations: Map<string, UserLocation>; // key: user_id
  loading: boolean;
  tracking: boolean;
  setCurrentLocation: (location: LocationCoordinates | null) => void;
  setUserLocation: (userId: string, location: UserLocation) => void;
  removeUserLocation: (userId: string) => void;
  clearAllLocations: () => void;
  setLoading: (loading: boolean) => void;
  setTracking: (tracking: boolean) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  currentLocation: null,
  userLocations: new Map(),
  loading: false,
  tracking: false,
  setCurrentLocation: (location) => set({ currentLocation: location }),
  setUserLocation: (userId, location) =>
    set((state) => {
      const newMap = new Map(state.userLocations);
      newMap.set(userId, location);
      return { userLocations: newMap };
    }),
  removeUserLocation: (userId) =>
    set((state) => {
      const newMap = new Map(state.userLocations);
      newMap.delete(userId);
      return { userLocations: newMap };
    }),
  clearAllLocations: () =>
    set({
      userLocations: new Map(),
      currentLocation: null,
    }),
  setLoading: (loading) => set({ loading }),
  setTracking: (tracking) => set({ tracking }),
}));
