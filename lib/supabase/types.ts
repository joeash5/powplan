/**
 * Database types - these should be generated from Supabase schema
 * For now, manually maintained to match the migration
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      trips: {
        Row: {
          id: string;
          name: string;
          location: string;
          start_date: string;
          end_date: string;
          created_by: string;
          created_at: string;
          updated_at: string;
          expected_group_size: number;
          payment_status: string;
          payment_intent_id: string | null;
          payment_amount: number | null;
          payment_currency: string | null;
          payment_completed_at: string | null;
          discount_code: string | null;
          discount_amount: number | null;
          discount_percentage: number | null;
          final_amount: number | null;
          can_create: boolean;
          location_latitude: number | null;
          location_longitude: number | null;
        };
        Insert: {
          id?: string;
          name: string;
          location: string;
          location_latitude?: number | null;
          location_longitude?: number | null;
          start_date: string;
          end_date: string;
          created_by: string;
          created_at?: string;
          updated_at?: string;
          expected_group_size?: number;
          payment_status?: string;
          payment_intent_id?: string | null;
          payment_amount?: number | null;
          payment_currency?: string | null;
          discount_code?: string | null;
          discount_amount?: number | null;
          discount_percentage?: number | null;
          final_amount?: number | null;
          can_create?: boolean;
          location_latitude?: number | null;
          location_longitude?: number | null;
        };
        Update: {
          id?: string;
          name?: string;
          location?: string;
          location_latitude?: number | null;
          location_longitude?: number | null;
          start_date?: string;
          end_date?: string;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          expected_group_size?: number;
          payment_status?: string;
          payment_intent_id?: string | null;
          payment_amount?: number | null;
          payment_currency?: string | null;
          payment_completed_at?: string | null;
          discount_code?: string | null;
          discount_amount?: number | null;
          discount_percentage?: number | null;
          final_amount?: number | null;
          can_create?: boolean;
          location_latitude?: number | null;
          location_longitude?: number | null;
        };
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          joined_at: string;
          role: 'creator' | 'member';
          location_sharing_enabled: boolean;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          joined_at?: string;
          role: 'creator' | 'member';
          location_sharing_enabled?: boolean;
        };
        Update: {
          id?: string;
          trip_id?: string;
          user_id?: string;
          joined_at?: string;
          role?: 'creator' | 'member';
          location_sharing_enabled?: boolean;
        };
      };
      user_locations: {
        Row: {
          id: string;
          user_id: string;
          trip_id: string;
          latitude: number;
          longitude: number;
          accuracy: number;
          heading: number | null;
          speed: number | null;
          status: 'moving' | 'stopped' | 'lift';
          timestamp: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          trip_id: string;
          latitude: number;
          longitude: number;
          accuracy: number;
          heading?: number | null;
          speed?: number | null;
          status: 'moving' | 'stopped' | 'lift';
          timestamp?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          trip_id?: string;
          latitude?: number;
          longitude?: number;
          accuracy?: number;
          heading?: number | null;
          speed?: number | null;
          status?: 'moving' | 'stopped' | 'lift';
          timestamp?: string;
          updated_at?: string;
        };
      };
      meetups: {
        Row: {
          id: string;
          trip_id: string;
          created_by: string;
          latitude: number;
          longitude: number;
          name: string | null;
          scheduled_time: string | null;
          type: 'pin' | 'rally' | 'scheduled';
          status: 'active' | 'completed' | 'cancelled';
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          created_by: string;
          latitude: number;
          longitude: number;
          name?: string | null;
          scheduled_time?: string | null;
          type: 'pin' | 'rally' | 'scheduled';
          status?: 'active' | 'completed' | 'cancelled';
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          created_by?: string;
          latitude?: number;
          longitude?: number;
          name?: string | null;
          scheduled_time?: string | null;
          type?: 'pin' | 'rally' | 'scheduled';
          status?: 'active' | 'completed' | 'cancelled';
          created_at?: string;
        };
      };
      rally_responses: {
        Row: {
          id: string;
          meetup_id: string;
          user_id: string;
          response: 'yes' | 'no';
          responded_at: string;
        };
        Insert: {
          id?: string;
          meetup_id: string;
          user_id: string;
          response: 'yes' | 'no';
          responded_at?: string;
        };
        Update: {
          id?: string;
          meetup_id?: string;
          user_id?: string;
          response?: 'yes' | 'no';
          responded_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          user_id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
