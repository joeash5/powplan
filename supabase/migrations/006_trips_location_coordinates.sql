-- Add coordinates for trip location (geocoded from area name) for map starting point
ALTER TABLE trips
  ADD COLUMN IF NOT EXISTS location_latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_longitude DOUBLE PRECISION;

COMMENT ON COLUMN trips.location IS 'Display name of the area (e.g. Tignes, Cervinia)';
COMMENT ON COLUMN trips.location_latitude IS 'Geocoded latitude for map center';
COMMENT ON COLUMN trips.location_longitude IS 'Geocoded longitude for map center';
