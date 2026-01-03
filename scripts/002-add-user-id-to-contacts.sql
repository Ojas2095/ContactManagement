-- adding user_id to contacts for personal management
ALTER TABLE public.contacts ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Enable RLS on contacts
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- adding RLS policies for personal contact management
DROP POLICY IF EXISTS "Allow users to view their own contacts" ON public.contacts;
CREATE POLICY "Allow users to view their own contacts" ON public.contacts
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow users to insert their own contacts" ON public.contacts;
CREATE POLICY "Allow users to insert their own contacts" ON public.contacts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow users to update their own contacts" ON public.contacts;
CREATE POLICY "Allow users to update their own contacts" ON public.contacts
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow users to delete their own contacts" ON public.contacts;
CREATE POLICY "Allow users to delete their own contacts" ON public.contacts
  FOR DELETE USING (auth.uid() = user_id);
