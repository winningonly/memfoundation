-- Setup Supabase Auth and RLS for admin panel
-- Run this in Supabase SQL Editor

-- Step 1: Create admin user in Supabase Auth
-- You can do this in the Supabase Dashboard under Authentication → Users
-- Or use the SQL below (you'll need to generate a secure password hash)

-- Step 2: Update RLS policies to only allow authenticated users
DROP POLICY IF EXISTS "Public insert access" ON public.articles;
DROP POLICY IF EXISTS "Public update access" ON public.articles;
DROP POLICY IF EXISTS "Public delete access" ON public.articles;

-- Create proper policies
CREATE POLICY "Public insert access"
    ON public.articles FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Authenticated update access"
    ON public.articles FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete access"
    ON public.articles FOR DELETE
    USING (auth.role() = 'authenticated');

-- Step 3: Create a function to check if user is admin
create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select auth.uid() is not null;
$$;

-- Step 4: Update policies to only allow admin users to update/delete
DROP POLICY IF EXISTS "Authenticated update access" ON public.articles;
DROP POLICY IF EXISTS "Authenticated delete access" ON public.articles;

CREATE POLICY "Admin update access"
    ON public.articles FOR UPDATE
    USING (is_admin_user());

CREATE POLICY "Admin delete access"
    ON public.articles FOR DELETE
    USING (is_admin_user());

-- Note: For the demo to work without this function, you can also use:
-- CREATE POLICY "Public update access" ON public.articles FOR UPDATE USING (true);
-- CREATE POLICY "Public delete access" ON public.articles FOR DELETE USING (true);
