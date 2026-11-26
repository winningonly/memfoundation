-- Fix INSERT policy to allow public submissions
-- Run this in Supabase SQL Editor

-- Drop the restrictive insert policy
DROP POLICY IF EXISTS "Admin insert access" ON public.articles;

-- Create a policy that allows anyone to insert (submit articles)
CREATE POLICY "Public insert access"
    ON public.articles FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Keep UPDATE and DELETE restricted to authenticated users
-- These should already be set up correctly
