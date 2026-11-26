# Supabase Auth Setup Guide

## Overview
The admin panel now uses Supabase Auth for secure authentication instead of localStorage.

## Step 1: Create Admin User in Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Users**
3. Click **"Add user"** or **"Create new user"**
4. Enter the admin credentials:
   - **Email:** `ezinnefoundation@gmail.com`
   - **Password:** (choose a secure password)
   - **Auto Confirm User:** ✅ (check this box)
5. Click **"Create user"**

## Step 2: Run the Auth Setup SQL

In Supabase SQL Editor, run the contents of `setup-supabase-auth.sql`:

```sql
-- This will:
-- 1. Update RLS policies to require authentication for updates/deletes
-- 2. Create an is_admin_user() function to check admin email
-- 3. Create policies that only allow admin users to modify articles
```

## Step 3: Test the Login

1. Go to `login.html` in your browser
2. Enter the admin email and password you created
3. Click "Login"
4. You should be redirected to `admin.html`

## How It Works

### Authentication Flow:
1. User enters credentials in login form
2. Credentials are sent to Supabase Auth
3. Supabase validates and returns a session token
4. Session is stored in browser (handled by Supabase client)
5. Admin panel checks for valid session on load
6. Logout clears the session from Supabase

### Security:
- ✅ Credentials never stored in localStorage
- ✅ Session managed by Supabase
- ✅ RLS policies protect database operations
- ✅ Only authenticated users can update/delete articles
- ✅ Admin check function ensures only specific email can modify

### RLS Policies:
- **Public:** Can read approved articles, can insert (submit) articles
- **Authenticated:** Can update/delete articles (but only if email matches admin)

## Troubleshooting

### "Invalid email or password"
- Check that the user exists in Supabase Auth → Users
- Verify the email matches exactly (case-sensitive)
- Try resetting the password in Supabase Dashboard

### "No rows updated" error when approving
- This means RLS is blocking the update
- Run `setup-supabase-auth.sql` to fix the policies
- For quick demo, you can use the simpler policy from the file comments:
  ```sql
  CREATE POLICY "Public update access" ON public.articles FOR UPDATE USING (true);
  CREATE POLICY "Public delete access" ON public.articles FOR DELETE USING (true);
  ```

### "User not found" error
- Make sure you created the user in Supabase Auth
- Check that email is verified (if email confirmation is enabled)

## Security Notes

⚠️ **Important:** The current setup uses a simple email check in SQL. For production, consider:

1. **Add role claims** to user metadata during signup
2. **Check role claims** instead of email in the SQL function
3. **Use Supabase Edge Functions** for more complex auth logic
4. **Implement proper role-based access control (RBAC)**

The email-based check (`is_admin_user()`) is sufficient for a single-admin scenario but should be enhanced for multi-admin setups.
