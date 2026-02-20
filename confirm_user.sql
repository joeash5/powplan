-- Run this in Supabase SQL Editor to manually confirm a user's email
-- Replace 'joeash5@gmail.com' with your actual email

UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email = 'joeash5@gmail.com';

-- Verify it worked:
SELECT id, email, email_confirmed_at, created_at
FROM auth.users
WHERE email = 'joeash5@gmail.com';
