-- Allow trip members to opt in to sharing their location with the group.
-- When true, their location is written to user_locations and shown on the map.
ALTER TABLE trip_members
  ADD COLUMN IF NOT EXISTS location_sharing_enabled BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN trip_members.location_sharing_enabled IS 'When true, this member has agreed to share their location with the trip group (shown on map).';

-- Allow users to update their own trip_members row (e.g. toggling location_sharing_enabled)
DROP POLICY IF EXISTS "Users can update own trip_members row" ON trip_members;
CREATE POLICY "Users can update own trip_members row"
  ON trip_members FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
