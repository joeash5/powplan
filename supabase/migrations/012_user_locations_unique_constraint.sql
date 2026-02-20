-- Add unique constraint on user_id, trip_id for user_locations
-- This allows upsert to work properly (one location per user per trip)
ALTER TABLE user_locations
  ADD CONSTRAINT user_locations_user_trip_unique UNIQUE (user_id, trip_id);

COMMENT ON CONSTRAINT user_locations_user_trip_unique ON user_locations IS 
  'Ensures each user has only one location record per trip, enabling upsert operations';
