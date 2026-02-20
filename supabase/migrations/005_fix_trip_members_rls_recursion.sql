-- Fix infinite recursion in trip_members RLS: the SELECT policy queried
-- trip_members itself. Use a SECURITY DEFINER function so the check
-- bypasses RLS and doesn't recurse.

CREATE OR REPLACE FUNCTION public.current_user_is_trip_member(p_trip_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM trip_members
    WHERE trip_id = p_trip_id AND user_id = auth.uid()
  );
$$;

-- Drop the recursive policy
DROP POLICY IF EXISTS "Users can view members of trips they belong to" ON trip_members;

-- Replace with policy that uses the function (no self-read of trip_members)
CREATE POLICY "Users can view members of trips they belong to"
  ON trip_members FOR SELECT
  USING (current_user_is_trip_member(trip_id));
