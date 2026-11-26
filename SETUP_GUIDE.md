# Quick Setup Guide

## 1. Configure Supabase

### Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up and create a new project
3. Wait for it to be ready (2-3 minutes)

### Get Your Credentials
1. In your Supabase dashboard, go to Settings → API
2. Copy:
   - **Project URL**
   - **anon public** key

### Run the SQL Schema
1. In Supabase, go to SQL Editor
2. Click "New Query"
3. Copy the contents of `supabase-schema.sql`
4. Paste and click "Run"

### Update .env File
Edit the `.env` file in your project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 2. Admin Login

### Default Credentials
- **Email:** admin@ezinnefoundation.org
- **Password:** admin123

### Access Admin Panel
1. Go to `login.html` in your browser
2. Enter the credentials above
3. You'll be redirected to `admin.html`

### Change Credentials (Important!)
Edit `login.js` to change the default credentials before deploying to production:
```javascript
const ADMIN_CREDENTIALS = {
    email: 'your-email@example.com',
    password: 'your-secure-password'
};
```

## 3. Testing Article Submission

### Submit an Article
1. Go to the main page (`index.html`)
2. Scroll to the "Community Articles" section
3. Fill out the form:
   - Your Name
   - Article Title
   - Article Content (min 100 characters)
   - Email Address
   - Category
   - Image (optional, JPG/PNG only, max 5MB)
4. Click "Submit Article"

### Approve the Article
1. Go to `login.html` and login
2. You'll be redirected to `admin.html`
3. Go to the "Pending" tab
4. Click "View" to read the article
5. Click "Approve" to publish it
6. Optionally click "Feature" to show it on the main page

### View on Website
1. Go to `articles.html` to see all approved articles
2. Featured articles will also appear on the main page

## Troubleshooting

### Articles not submitting
- Check browser console for errors (F12)
- Verify your `.env` file has correct Supabase credentials
- Make sure you ran the SQL schema in Supabase
- Check that the storage bucket `article-images` exists

### Can't access admin panel
- Make sure you're logged in via `login.html`
- Check that session hasn't expired (24 hours)
- Try clearing localStorage and logging in again

### Images not uploading
- Check file size (must be < 5MB)
- Check file type (must be JPG or PNG)
- Verify storage bucket exists in Supabase
- Check console for specific error messages

### Articles not appearing on admin panel
- Check the Supabase database directly
- Go to Table Editor → articles
- Verify the article was inserted
- Check status column (should be 'pending')

## Security Notes

⚠️ **This is a demo setup. For production:**

1. **Use Supabase Auth** instead of client-side authentication
2. **Implement proper session management** with JWT tokens
3. **Change default admin credentials** immediately
4. **Add rate limiting** to prevent abuse
5. **Implement email verification** for submissions
6. **Add CAPTCHA** to prevent spam submissions
7. **Use environment variables** for all sensitive data
8. **Enable Row Level Security** properly in Supabase

## File Structure

```
memfoundation/
├── .env                    # Supabase credentials (DO NOT COMMIT)
├── .env.example           # Template for .env
├── index.html             # Main website
├── admin.html             # Admin panel
├── login.html             # Admin login
├── articles.html          # All articles page
├── script.js              # Main page JavaScript
├── admin.js               # Admin panel JavaScript
├── login.js               # Login JavaScript
├── articles.js            # Articles page JavaScript
├── supabase-client.js     # Supabase client configuration
├── supabase-schema.sql    # Database schema
├── style.css              # Styles
└── public/                # Static assets
    ├── logo.png
    ├── healthcare.png
    └── ... (other images)
```

## Support

For detailed setup instructions, see `SUPABASE_SETUP.md`
