import { create } from 'zustand';
import { Meetup, RallyResponse, MeetupWithResponses } from '@/types/meetup';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from './authStore';

interface MeetupState {
  meetups: Meetup[];
  rallyResponses: Map<string, RallyResponse[]>; // key: meetup_id
  loading: boolean;
  setMeetups: (meetups: Meetup[]) => void;
  addMeetup: (meetup: Meetup) => void;
  updateMeetup: (meetupId: string, updates: Partial<Meetup>) => void;
  removeMeetup: (meetupId: string) => void;
  setRallyResponses: (meetupId: string, responses: RallyResponse[]) => void;
  addRallyResponse: (meetupId: string, response: RallyResponse) => void;
  setLoading: (loading: boolean) => void;
  fetchMeetups: (tripId: string) => Promise<void>;
  fetchRallyResponses: (meetupId: string) => Promise<void>;
  createMeetup: (meetup: Omit<Meetup, 'id' | 'created_at'>) => Promise<Meetup | null>;
  respondToRally: (meetupId: string, response: 'yes' | 'no') => Promise<void>;
}

export const useMeetupStore = create<MeetupState>((set, get) => ({
  meetups: [],
  rallyResponses: new Map(),
  loading: false,
  setMeetups: (meetups) => set({ meetups }),
  addMeetup: (meetup) =>
    set((state) => ({
      meetups: [...state.meetups, meetup],
    })),
  updateMeetup: (meetupId, updates) =>
    set((state) => ({
      meetups: state.meetups.map((m) =>
        m.id === meetupId ? { ...m, ...updates } : m
      ),
    })),
  removeMeetup: (meetupId) =>
    set((state) => ({
      meetups: state.meetups.filter((m) => m.id !== meetupId),
    })),
  setRallyResponses: (meetupId, responses) =>
    set((state) => {
      const newMap = new Map(state.rallyResponses);
      newMap.set(meetupId, responses);
      return { rallyResponses: newMap };
    }),
  addRallyResponse: (meetupId, response) =>
    set((state) => {
      const newMap = new Map(state.rallyResponses);
      const existing = newMap.get(meetupId) || [];
      const updated = existing.filter((r) => r.user_id !== response.user_id);
      updated.push(response);
      newMap.set(meetupId, updated);
      return { rallyResponses: newMap };
    }),
  setLoading: (loading) => set({ loading }),
  fetchMeetups: async (tripId: string) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('meetups')
        .select('*')
        .eq('trip_id', tripId)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ meetups: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching meetups:', error);
      set({ loading: false });
    }
  },
  fetchRallyResponses: async (meetupId: string) => {
    try {
      const { data, error } = await supabase
        .from('rally_responses')
        .select('*')
        .eq('meetup_id', meetupId);

      if (error) throw error;
      get().setRallyResponses(meetupId, data || []);
    } catch (error) {
      console.error('Error fetching rally responses:', error);
    }
  },
  createMeetup: async (meetupData) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('meetups')
        .insert(meetupData)
        .select()
        .single();

      if (error) throw error;
      set({ loading: false });
      return data;
    } catch (error) {
      console.error('Error creating meetup:', error);
      set({ loading: false });
      return null;
    }
  },
  respondToRally: async (meetupId: string, response: 'yes' | 'no') => {
    const { user } = useAuthStore.getState();
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase
        .from('rally_responses')
        .upsert({
          meetup_id: meetupId,
          user_id: user.id,
          response,
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        get().addRallyResponse(meetupId, data);
      }
    } catch (error) {
      console.error('Error responding to rally:', error);
      throw error;
    }
  },
}));
