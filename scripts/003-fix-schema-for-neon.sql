-- removed foreign key reference to auth.users and auth.uid() policies
-- This is because we are using Neon which doesn't have the Supabase 'auth' schema

-- First, remove any existing policies that might reference auth.uid()
DROP POLICY IF EXISTS "Allow users to view their own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Allow users to insert their own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Allow users to update their own contacts" ON public.contacts;
DROP POLICY IF EXISTS "Allow users to delete their own contacts" ON public.contacts;

-- Disable RLS for now since we're using a public demo approach or custom auth
ALTER TABLE public.contacts DISABLE ROW LEVEL SECURITY;

-- If user_id exists, we can keep the column for tracking but remove the foreign key constraint
-- We need to find the constraint name first or just try to drop it if we know it
-- For simplicity in this script, we'll just ensure the column exists without the constraint
ALTER TABLE public.contacts DROP CONSTRAINT IF EXISTS contacts_user_id_fkey;
