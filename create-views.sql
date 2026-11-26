-- Views for the articles table
-- Run this in Supabase SQL Editor if you need to recreate the views

-- View for featured articles (shown on main page)
CREATE OR REPLACE VIEW featured_articles_view AS
SELECT *
FROM public.articles
WHERE status = 'approved' AND featured = true
ORDER BY display_order ASC, created_at DESC;

-- View for all approved articles (shown on articles page)
CREATE OR REPLACE VIEW approved_articles_view AS
SELECT *
FROM public.articles
WHERE status = 'approved'
ORDER BY display_order ASC, created_at DESC;
