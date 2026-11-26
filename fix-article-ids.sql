-- Fix article IDs: Convert numeric IDs to UUIDs
-- Run this in Supabase SQL Editor

-- First, add a temporary column to store the old IDs
ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS old_id INTEGER;

-- Copy current IDs to old_id column
UPDATE public.articles
SET old_id = id::INTEGER;

-- Now we need to recreate the table with proper UUIDs
-- This is a multi-step process

-- Step 1: Create a backup of the data
CREATE TABLE articles_backup AS SELECT * FROM public.articles;

-- Step 2: Drop the old table
DROP TABLE public.articles;

-- Step 3: Recreate the table with proper UUID column
CREATE TABLE public.articles (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  content text NOT NULL,
  author_name text NOT NULL,
  author_email text NOT NULL,
  category text NOT NULL,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])),
  featured boolean DEFAULT false,
  display_order integer DEFAULT 0,
  image_url text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT articles_pkey PRIMARY KEY (id)
);

-- Step 4: Restore data from backup (generating new UUIDs)
INSERT INTO public.articles (title, content, author_name, author_email, category, status, featured, display_order, image_url, created_at, updated_at)
SELECT title, content, author_name, author_email, category, status, featured, 0, image_url, created_at, updated_at
FROM articles_backup;

-- Step 5: Recreate indexes
CREATE INDEX idx_articles_status ON public.articles(status);
CREATE INDEX idx_articles_featured ON public.articles(featured);
CREATE INDEX idx_articles_category ON public.articles(category);
CREATE INDEX idx_articles_created_at ON public.articles(created_at DESC);

-- Step 6: Recreate RLS policies
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access for approved articles"
    ON public.articles FOR SELECT
    USING (status = 'approved');

CREATE POLICY "Public insert access"
    ON public.articles FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admin update access"
    ON public.articles FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admin delete access"
    ON public.articles FOR DELETE
    USING (auth.role() = 'authenticated');

-- Step 7: Recreate trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_articles_updated_at
    BEFORE UPDATE ON public.articles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Step 8: Drop backup table (optional - comment out if you want to keep it)
-- DROP TABLE articles_backup;
