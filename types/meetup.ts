export type MeetupType = 'pin' | 'rally' | 'scheduled';
export type MeetupStatus = 'active' | 'completed' | 'cancelled';
export type RallyResponse = 'yes' | 'no';

export interface Meetup {
  id: string;
  trip_id: string;
  created_by: string;
  latitude: number;
  longitude: number;
  name: string | null;
  scheduled_time: string | null;
  type: MeetupType;
  status: MeetupStatus;
  created_at: string;
}

export interface RallyResponse {
  id: string;
  meetup_id: string;
  user_id: string;
  response: RallyResponse;
  responded_at: string;
}

export interface MeetupWithResponses extends Meetup {
  responses?: RallyResponse[];
}
