-- Add expected group size to trips (feeds cost: £1 per person)
ALTER TABLE trips
ADD COLUMN IF NOT EXISTS expected_group_size INTEGER NOT NULL DEFAULT 1
CHECK (expected_group_size >= 1 AND expected_group_size <= 100);

COMMENT ON COLUMN trips.expected_group_size IS 'Number of people in the group; used for pricing (£1 per person).';
