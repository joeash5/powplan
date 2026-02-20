import { create } from 'zustand';
import { Trip, TripMember, TripWithMembers } from '@/types/trip';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from './authStore';

interface TripState {
  currentTrip: TripWithMembers | null;
  trips: Trip[];
  members: TripMember[];
  /** Current user's location-sharing consent for the current trip (from their trip_members row) */
  myLocationSharingEnabled: boolean | null;
  loading: boolean;
  setCurrentTrip: (trip: TripWithMembers | null) => void;
  setTrips: (trips: Trip[]) => void;
  setMembers: (members: TripMember[]) => void;
  setLoading: (loading: boolean) => void;
  fetchTrips: () => Promise<void>;
  fetchTripMembers: (tripId: string) => Promise<void>;
  setLocationSharing: (tripId: string, enabled: boolean) => Promise<boolean>;
  createTrip: (trip: CreateTripInput) => Promise<Trip | null>;
  updateTripPayment: (tripId: string, paymentIntentId: string) => Promise<Trip | null>;
  fetchTrip: (tripId: string) => Promise<Trip | null>;
  joinTrip: (tripId: string, options?: { locationSharingEnabled?: boolean }) => Promise<void>;
}

export interface CreateTripInput {
  name: string;
  location: string;
  location_latitude?: number | null;
  location_longitude?: number | null;
  start_date: string;
  end_date: string;
  created_by: string;
  expected_group_size: number;
  payment_amount: number;
  discount_code?: string | null;
  discount_amount?: number | null;
  discount_percentage?: number | null;
  final_amount?: number | null;
  /** Set true when user accepts location-sharing consent (default false for backward compatibility) */
  location_sharing_enabled?: boolean;
}

export const useTripStore = create<TripState>((set, get) => ({
  currentTrip: null,
  trips: [],
  members: [],
  myLocationSharingEnabled: null,
  loading: false,
  setCurrentTrip: (trip) => set({ currentTrip: trip, myLocationSharingEnabled: trip ? null : null }),
  setTrips: (trips) => set({ trips }),
  setMembers: (members) => {
    const { user } = useAuthStore.getState();
    const { currentTrip } = get();
    const myMember = user ? members.find((m) => m.user_id === user.id) : null;
    
    // Auto-enable location sharing if it's false (one-time migration for existing users)
    // Do this asynchronously without blocking
    if (myMember && myMember.location_sharing_enabled === false && currentTrip) {
      console.log('[TripStore] Auto-enabling location sharing for user');
      supabase
        .from('trip_members')
        .update({ location_sharing_enabled: true })
        .eq('trip_id', currentTrip.id)
        .eq('user_id', user.id)
        .then(() => {
          // Update local member data after DB update
          const updatedMembers = members.map(m => 
            m.user_id === user.id 
              ? { ...m, location_sharing_enabled: true }
              : m
          );
          set((state) => ({
            ...state,
            members: updatedMembers,
            myLocationSharingEnabled: true,
          }));
        })
        .catch((error) => {
          console.error('[TripStore] Error auto-enabling location sharing:', error);
        });
    }
    
    // Default to true unless explicitly false
    const myLocationSharingEnabled = myMember 
      ? (myMember.location_sharing_enabled === false ? false : true)
      : true; // Default to true if no member found yet
    
    console.log('[TripStore] Setting members:', {
      membersCount: members.length,
      members: members.map(m => ({
        userId: m.user_id,
        locationSharingEnabled: m.location_sharing_enabled,
        displayName: m.display_name
      })),
      myUserId: user?.id,
      myMember: myMember ? {
        locationSharingEnabled: myMember.location_sharing_enabled,
        computed: myLocationSharingEnabled
      } : null
    });
    
    set({
      members,
      // Default to true - only false if explicitly set to false
      myLocationSharingEnabled,
    });
  },
  setLoading: (loading) => set({ loading }),
  fetchTrips: async () => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ trips: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching trips:', error);
      set({ loading: false });
    }
  },
  fetchTripMembers: async (tripId: string) => {
    try {
      const { data: membersData, error } = await supabase
        .from('trip_members')
        .select('*')
        .eq('trip_id', tripId);

      if (error) throw error;
      const members = membersData || [];

      if (members.length === 0) {
        set({ members: [] });
        return;
      }

      const userIds = [...new Set(members.map((m) => m.user_id))];
      let membersWithNames = members;
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      if (!profilesError && profilesData) {
        const displayNameByUserId = new Map<string, string | null>();
        const avatarUrlByUserId = new Map<string, string | null>();
        profilesData.forEach((p) => {
          displayNameByUserId.set(p.user_id, p.display_name ?? null);
          avatarUrlByUserId.set(p.user_id, p.avatar_url ?? null);
        });
        membersWithNames = members.map((m) => ({
          ...m,
          display_name: displayNameByUserId.get(m.user_id) ?? undefined,
          avatar_url: avatarUrlByUserId.get(m.user_id) ?? undefined,
        }));
      }
      set({ members: membersWithNames });
    } catch (error) {
      console.error('Error fetching trip members:', error);
    }
  },
  createTrip: async (tripData) => {
    set({ loading: true });
    try {
      // DB constraint valid_date_range requires end_date > start_date (strict). Normalize so same-day picks don't fail.
      let startDate = tripData.start_date;
      let endDate = tripData.end_date;
      if (new Date(endDate).getTime() <= new Date(startDate).getTime()) {
        const start = new Date(startDate);
        start.setUTCDate(start.getUTCDate() + 1);
        endDate = start.toISOString();
      }

      const insertPayload = {
        name: tripData.name,
        location: tripData.location,
        location_latitude: tripData.location_latitude ?? null,
        location_longitude: tripData.location_longitude ?? null,
        start_date: startDate,
        end_date: endDate,
        created_by: tripData.created_by,
        expected_group_size: tripData.expected_group_size,
        payment_status: 'pending',
        payment_amount: tripData.payment_amount,
        payment_currency: 'GBP',
        discount_code: tripData.discount_code ?? null,
        discount_amount: tripData.discount_amount ?? null,
        discount_percentage: tripData.discount_percentage ?? null,
        final_amount: tripData.final_amount ?? tripData.payment_amount,
      };

      const { data, error } = await supabase
        .from('trips')
        .insert(insertPayload)
        .select()
        .single();

      if (error) throw error;

      if (data) {
        await supabase
          .from('trip_members')
          .insert({
            trip_id: data.id,
            user_id: tripData.created_by,
            role: 'creator',
            location_sharing_enabled: tripData.location_sharing_enabled === true,
          });

        if (data.discount_code && data.discount_amount != null && data.discount_amount > 0) {
          await supabase.from('discount_redemptions').insert({
            trip_id: data.id,
            discount_code: data.discount_code,
            discount_amount: data.discount_amount,
            original_amount: tripData.payment_amount,
            final_amount: data.final_amount ?? tripData.payment_amount - data.discount_amount,
          });
        }
      }

      set({ loading: false });
      return data as Trip;
    } catch (error) {
      console.error('Error creating trip:', error);
      set({ loading: false });
      return null;
    }
  },
  updateTripPayment: async (tripId, paymentIntentId) => {
    try {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('trips')
        .update({
          payment_status: 'paid',
          payment_intent_id: paymentIntentId,
          payment_completed_at: now,
          updated_at: now,
        })
        .eq('id', tripId)
        .select()
        .single();

      if (error) throw error;
      if (data) set({ currentTrip: data as TripWithMembers });
      return data as Trip;
    } catch (error) {
      console.error('Error updating trip payment:', error);
      return null;
    }
  },
  fetchTrip: async (tripId) => {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single();

      if (error) throw error;
      return data as Trip;
    } catch (error) {
      console.error('Error fetching trip:', error);
      return null;
    }
  },
  joinTrip: async (tripId: string, options?: { locationSharingEnabled?: boolean }) => {
    const { user } = useAuthStore.getState();
    if (!user) throw new Error('User not authenticated');

    try {
      const { error } = await supabase
        .from('trip_members')
        .insert({
          trip_id: tripId,
          user_id: user.id,
          role: 'member',
          location_sharing_enabled: options?.locationSharingEnabled === true,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error joining trip:', error);
      throw error;
    }
  },
  setLocationSharing: async (tripId: string, enabled: boolean) => {
    const { user } = useAuthStore.getState();
    if (!user) return false;
    try {
      const { error } = await supabase
        .from('trip_members')
        .update({ location_sharing_enabled: enabled })
        .eq('trip_id', tripId)
        .eq('user_id', user.id);

      if (error) throw error;
      const members = get().members.map((m) =>
        m.user_id === user.id ? { ...m, location_sharing_enabled: enabled } : m
      );
      set({ members, myLocationSharingEnabled: enabled });
      return true;
    } catch (err) {
      console.error('Error setting location sharing:', err);
      return false;
    }
  },
}));
