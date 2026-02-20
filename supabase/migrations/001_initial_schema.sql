-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
ALTER DATABASE postgres SET row_security = on;

-- Trips table
CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_date_range CHECK (end_date > start_date)
);

-- Trip members table
CREATE TABLE trip_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  role TEXT NOT NULL CHECK (role IN ('creator', 'member')),
  UNIQUE(trip_id, user_id)
);

-- User locations table (realtime)
CREATE TABLE user_locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  accuracy DOUBLE PRECISION NOT NULL,
  heading DOUBLE PRECISION,
  speed DOUBLE PRECISION,
  status TEXT NOT NULL CHECK (status IN ('moving', 'stopped', 'lift')),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_coordinates CHECK (
    latitude >= -90 AND latitude <= 90 AND
    longitude >= -180 AND longitude <= 180
  )
);

-- Meetups table
CREATE TABLE meetups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  name TEXT,
  scheduled_time TIMESTAMPTZ,
  type TEXT NOT NULL CHECK (type IN ('pin', 'rally', 'scheduled')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_meetup_coordinates CHECK (
    latitude >= -90 AND latitude <= 90 AND
    longitude >= -180 AND longitude <= 180
  )
);

-- Rally responses table
CREATE TABLE rally_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meetup_id UUID NOT NULL REFERENCES meetups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  response TEXT NOT NULL CHECK (response IN ('yes', 'no')),
  responded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(meetup_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_trip_members_trip_id ON trip_members(trip_id);
CREATE INDEX idx_trip_members_user_id ON trip_members(user_id);
CREATE INDEX idx_user_locations_trip_id ON user_locations(trip_id);
CREATE INDEX idx_user_locations_user_id ON user_locations(user_id);
CREATE INDEX idx_user_locations_timestamp ON user_locations(timestamp DESC);
CREATE INDEX idx_meetups_trip_id ON meetups(trip_id);
CREATE INDEX idx_meetups_status ON meetups(status);
CREATE INDEX idx_rally_responses_meetup_id ON rally_responses(meetup_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_trips_updated_at BEFORE UPDATE ON trips
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_locations_updated_at BEFORE UPDATE ON user_locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetups ENABLE ROW LEVEL SECURITY;
ALTER TABLE rally_responses ENABLE ROW LEVEL SECURITY;

-- Trips policies
CREATE POLICY "Users can view trips they are members of"
  ON trips FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = trips.id
      AND trip_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create trips"
  ON trips FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Trip creators can update their trips"
  ON trips FOR UPDATE
  USING (auth.uid() = created_by);

CREATE POLICY "Trip creators can delete their trips"
  ON trips FOR DELETE
  USING (auth.uid() = created_by);

-- Trip members policies
CREATE POLICY "Users can view members of trips they belong to"
  ON trip_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trip_members tm
      WHERE tm.trip_id = trip_members.trip_id
      AND tm.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip creators can add members"
  ON trip_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_members.trip_id
      AND trips.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can join trips via invite"
  ON trip_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User locations policies
CREATE POLICY "Users can view locations for trips they belong to"
  ON user_locations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = user_locations.trip_id
      AND trip_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own locations"
  ON user_locations FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = user_locations.trip_id
      AND trip_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own locations"
  ON user_locations FOR UPDATE
  USING (auth.uid() = user_id);

-- Meetups policies
CREATE POLICY "Users can view meetups for trips they belong to"
  ON meetups FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = meetups.trip_id
      AND trip_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip members can create meetups"
  ON meetups FOR INSERT
  WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = meetups.trip_id
      AND trip_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Meetup creators can update their meetups"
  ON meetups FOR UPDATE
  USING (auth.uid() = created_by);

-- Rally responses policies
CREATE POLICY "Users can view rally responses for meetups in their trips"
  ON rally_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM meetups m
      JOIN trip_members tm ON tm.trip_id = m.trip_id
      WHERE m.id = rally_responses.meetup_id
      AND tm.user_id = auth.uid()
    )
  );

CREATE POLICY "Trip members can respond to rallies"
  ON rally_responses FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM meetups m
      JOIN trip_members tm ON tm.trip_id = m.trip_id
      WHERE m.id = rally_responses.meetup_id
      AND tm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own rally responses"
  ON rally_responses FOR UPDATE
  USING (auth.uid() = user_id);

-- Enable Realtime for user_locations
ALTER PUBLICATION supabase_realtime ADD TABLE user_locations;
ALTER PUBLICATION supabase_realtime ADD TABLE meetups;
ALTER PUBLICATION supabase_realtime ADD TABLE rally_responses;
