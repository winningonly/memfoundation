-- Fix RLS policies to allow updates for anon key (for demo purposes)
-- Run this in Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Public insert access" ON public.articles;
DROP POLICY IF EXISTS "Admin update access" ON public.articles;
DROP POLICY IF EXISTS "Admin delete access" ON public.articles;

-- Create new policies that allow anon key to update/delete (for demo)
-- In production, you should use proper authentication

CREATE POLICY "Public insert access"
    ON public.articles FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Public update access"
    ON public.articles FOR UPDATE
    USING (true);

CREATE POLICY "Public delete access"
    ON public.articles FOR DELETE
    USING (true);
