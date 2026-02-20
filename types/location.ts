export type LocationStatus = 'moving' | 'stopped' | 'lift';

export interface UserLocation {
  id: string;
  user_id: string;
  trip_id: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  status: LocationStatus;
  timestamp: string;
  updated_at: string;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  timestamp: Date;
}
