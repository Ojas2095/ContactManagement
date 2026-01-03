-- Create contacts table in Supabase (PostgreSQL)
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert (for public contact form)
CREATE POLICY "Allow public insert" ON contacts FOR INSERT WITH CHECK (true);

-- Create policy to allow authenticated users to select (for dashboard)
-- For this simple demo, we'll allow public select as well, but in production, 
-- you'd likely want this to be authenticated.
CREATE POLICY "Allow public select" ON contacts FOR SELECT USING (true);

-- Create policy to allow public delete for demo purposes
CREATE POLICY "Allow public delete" ON contacts FOR DELETE USING (true);
