# Supabase Setup Guide

This guide will help you set up Supabase for the article management system.

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Choose your organization or create one
5. Fill in project details:
   - Name: `ezinne-foundation`
   - Database Password: (save this securely)
   - Region: Choose closest to your users
6. Wait for the project to be created (2-3 minutes)

## Step 2: Get Your Credentials

1. Go to your project dashboard
2. Click on "Settings" (gear icon)
3. Select "API"
4. Copy these values:
   - **Project URL** (under "Project API keys")
   - **anon public** key (under "Project API keys")

## Step 3: Run the SQL Schema

1. In your Supabase dashboard, click on "SQL Editor" (icon with `</>`)
2. Click "New Query"
3. Copy the contents of `supabase-schema.sql`
4. Paste it into the SQL editor
5. Click "Run" (or press Ctrl+Enter)
6. This will create:
   - `articles` table
   - `article-images` storage bucket
   - Row Level Security policies
   - Indexes for performance

## Step 4: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and replace with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 5: Enable Storage Bucket (Manual Step)

The SQL should create the bucket, but you can verify:

1. Go to "Storage" in your Supabase dashboard
2. You should see a bucket named `article-images`
3. Make sure it's set to "Public"

## Step 6: Test the Setup

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Try submitting an article from the main page
3. Go to `admin.html` to approve it
4. Check `articles.html` to see it displayed

## Database Schema Overview

### Articles Table
- `id`: UUID (primary key)
- `title`: Article title
- `content`: Article content
- `author_name`: Author's name
- `author_email`: Author's email
- `category`: Article category
- `status`: 'pending', 'approved', or 'rejected'
- `featured`: Boolean (true if featured on main page)
- `image_url`: URL to article image (optional)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Storage Bucket
- **Name**: `article-images`
- **Access**: Public
- **Purpose**: Store article images

## Security Notes

### Current Setup (Demo Mode)
- Anyone can submit articles (public insert)
- Anyone can read approved articles (public select)
- **Important**: Update/ Delete require authentication

### For Production
You should implement proper authentication:

1. Enable Supabase Auth
2. Create an admin role
3. Update RLS policies:
   ```sql
   -- Only allow admins to update/delete
   CREATE POLICY "Admin only update"
       ON articles FOR UPDATE
       USING (auth.jwt() ->> 'role' = 'admin');

   CREATE POLICY "Admin only delete"
       ON articles FOR DELETE
       USING (auth.jwt() ->> 'role' = 'admin');
   ```

## Troubleshooting

### "Storage bucket not found"
- Go to Storage in Supabase dashboard
- Create bucket named `article-images`
- Set it to public

### "Permission denied"
- Check RLS policies in SQL Editor
- Make sure storage policies are set correctly

### Images not uploading
- Check console for errors
- Verify bucket is public
- Check file size (max 5MB)

### Articles not appearing
- Check if status is 'approved'
- Check if featured is true (for main page)
- Verify RLS policies allow reading

## Next Steps

1. Implement admin authentication
2. Add image compression/optimization
3. Add article editing functionality
4. Add email notifications for new submissions
5. Add search functionality
