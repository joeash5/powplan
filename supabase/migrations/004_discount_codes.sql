-- Discount codes: one row per code. The "how much" is not stored per-trip;
-- it's computed from discount_type + discount_value when the code is applied.
-- No mapping table needed between codes and trips for the discount amount:
-- trips store the result (discount_amount, final_amount); discount_redemptions
-- records that a code was used for a trip (for analytics and use limits).

CREATE TABLE discount_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  max_uses INTEGER,
  current_uses INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE discount_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  discount_code TEXT NOT NULL,
  discount_amount NUMERIC(10,2) NOT NULL,
  original_amount NUMERIC(10,2),
  final_amount NUMERIC(10,2),
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_discount_codes_code ON discount_codes(code);
CREATE INDEX idx_discount_redemptions_trip_id ON discount_redemptions(trip_id);

-- Increment current_uses when a redemption is inserted
CREATE OR REPLACE FUNCTION increment_discount_uses()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE discount_codes
  SET current_uses = current_uses + 1
  WHERE code = NEW.discount_code;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER discount_redemption_increment_uses
  AFTER INSERT ON discount_redemptions
  FOR EACH ROW EXECUTE FUNCTION increment_discount_uses();

-- RLS
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_redemptions ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read active discount codes (to validate at create-trip time)
CREATE POLICY "Authenticated can read discount_codes"
  ON discount_codes FOR SELECT
  TO authenticated
  USING (true);

-- Only allow insert to discount_redemptions when the trip belongs to the user (creator)
CREATE POLICY "Creator can insert redemption for own trip"
  ON discount_redemptions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM trip_members
      WHERE trip_members.trip_id = discount_redemptions.trip_id
        AND trip_members.user_id = auth.uid()
        AND trip_members.role = 'creator'
    )
  );

-- Service role / dashboard can manage discount_codes (insert/update for adding codes)
CREATE POLICY "Service role can manage discount_codes"
  ON discount_codes FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
