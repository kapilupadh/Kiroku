# Database Migration Instructions

## ⚠️ IMPORTANT: Run This SQL in Supabase

Before using the Explore Fandom feature, you must run the complete database migration.

### Steps:

1. **Open Supabase Dashboard**: Go to https://supabase.com and select your project
2. **Navigate to SQL Editor**: Click on "SQL Editor" in the left sidebar
3. **Create New Query**: Click "+ New Query" button
4. **Copy the SQL**: Open [`complete_migration.sql`](file:///d:/VS%20Code/React/Kiroku-project/Kiroku/database/complete_migration.sql) and copy ALL the SQL code
5. **Paste and Run**: Paste the code into the SQL editor and click **"Run"** (or press Ctrl/Cmd + Enter)

> [!IMPORTANT]
> Use **`complete_migration.sql`** - This includes profiles, posts, likes, AND comments tables with all RLS policies in the correct order.

### What This Migration Does:

- ✅ Creates `profiles` table for user data
- ✅ Creates `posts` table with likes_count and comments_count
- ✅ Creates `likes` table for post likes
- ✅ Creates `comments` table for post comments
- ✅ Adds Row Level Security (RLS) policies for all tables
- ✅ Creates indexes for better query performance

### Verification:

After running the migration, verify in Supabase:

1. Go to "Table Editor" → You should see a new `comments` table
2. Check the `posts` table → Should have a new `comments_count` column
3. Go to "Authentication" → "Policies" → Verify RLS policies for `comments` table

---

## Features Now Available:

### ✨ Explore Fandom Page

- **Username Creation**: Users create a unique username (cannot use "Kiroku")
- **Post Feed**: View all community posts in reverse chronological order
- **Create Posts**: Share opinions about anime with the community
- **Like Posts**: Like/unlike posts with optimistic UI updates
- **Comment System**:
  - Click comment icon to expand/collapse comments
  - Add comments to posts
  - View all comments on a post
  - Delete your own comments
- **Share Posts**: Copy post link to clipboard via share button

### 🛡️ Security Features:

- Row Level Security (RLS) enabled on all tables
- Users can only delete their own comments
- Username "Kiroku" is reserved for the system
- Usernames must be unique and at least 3 characters

### 🎨 UI/UX:

- Consistent styling with the rest of the Kiroku app
- Smooth animations for comment expand/collapse
- Optimistic UI updates for likes and comments
- Loading states for async operations
- Empty states for no posts/comments

---

## Next Steps:

1. Run the SQL migration (instructions above)
2. Start/restart your dev server: `npm run dev`
3. Navigate to the app and click on "Explore Fandom" tab
4. Create your username
5. Start posting and interacting with the community!

## Troubleshooting:

**"Error fetching posts"**: Make sure you ran the SQL migration and RLS policies are set correctly

**"Username already taken"**: Try a different username

**Comments not loading**: Check browser console for errors, verify comments table exists

**Share not working**: Ensure your browser supports the Clipboard API (most modern browsers do)
