-- Allow trip creators to SELECT their trip immediately after INSERT.
-- Without this, INSERT ... RETURNING fails because the SELECT policy only
-- allows viewing trips where you're in trip_members, and the creator
-- isn't added to trip_members until after the trip row is returned.

CREATE POLICY "Creators can view their own trip"
  ON trips FOR SELECT
  USING (auth.uid() = created_by);
