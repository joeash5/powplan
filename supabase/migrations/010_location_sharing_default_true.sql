-- Change default for location_sharing_enabled to true
-- Update existing false values to true (default behavior)
ALTER TABLE trip_members
  ALTER COLUMN location_sharing_enabled SET DEFAULT true;

-- Update all existing false values to true (one-time migration)
-- Users can still explicitly turn it off via the toggle
UPDATE trip_members
SET location_sharing_enabled = true
WHERE location_sharing_enabled = false;

COMMENT ON COLUMN trip_members.location_sharing_enabled IS 'When true, this member has agreed to share their location with the trip group (shown on map). Defaults to true.';
