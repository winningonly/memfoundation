-- Add display_order column to articles table
-- Run this in Supabase SQL Editor if you already have the table created

ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- Update existing articles to have display_order based on created_at
UPDATE public.articles
SET display_order = EXTRACT(EPOCH FROM created_at)::INTEGER
WHERE display_order = 0;
