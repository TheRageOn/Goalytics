# 🎨 Mock Mode Guide - View Designs Without MongoDB

## What is Mock Mode?

Mock Mode allows you to preview all the page designs and UI without needing to set up MongoDB or the backend. It uses fake data to populate all the components so you can see how everything looks.

## How to Use Mock Mode

### Method 1: Using the Toggle Button (Easiest)

1. **Start the development server:**
   ```bash
   cd /Users/rajak/Desktop/Siddhartha/Goalytics/frontend
   npm run dev
   ```

2. **Open your browser** to `http://localhost:3000`

3. **Look for the gold button** (🎨) in the bottom-right corner of the page

4. **Click the button** and then click "ENABLE MOCK MODE"

5. You'll be automatically redirected to the dashboard with fake data!

6. **Browse all pages:**
   - Dashboard: `/user/dashboard`
   - Matches: `/user/matches`
   - Predictions: `/user/predictions`
   - Leaderboard: `/user/leaderboard`
   - Profile: `/user/profile`
   - Admin pages: `/admin/dashboard`, `/admin/matches`, etc.

7. **To exit Mock Mode:** Click the button again and select "DISABLE MOCK MODE"

### Method 2: Manual Setup

If you prefer to do it manually:

1. Open your browser console (F12)
2. Run these commands:
   ```javascript
   localStorage.setItem('authToken', 'mock-jwt-token-for-design-preview');
   localStorage.setItem('user', JSON.stringify({
     _id: "mock-user-123",
     name: "Alex Martinez",
     email: "alex@example.com",
     points: 2450,
     role: "user"
   }));
   ```
3. Refresh the page and navigate to `/user/dashboard`

## What Data is Available?

The mock data includes:

- **User Profile:** A sample user with 2450 points
- **Dashboard Stats:** Total points, predictions made, rank, etc.
- **Top 5 Leaderboard:** Sample top players
- **Upcoming Match:** Brazil vs Argentina
- **Past Matches:** Sample completed and upcoming matches
- **Predictions:** Sample user predictions with points earned

## Pages You Can View

### User Pages:
- ✅ Dashboard (`/user/dashboard`) - Main overview with stats
- ✅ Matches (`/user/matches`) - All tournament matches
- ✅ Predictions (`/user/predictions`) - Your prediction history
- ✅ Leaderboard (`/user/leaderboard`) - Global rankings
- ✅ Profile (`/user/profile`) - User profile settings

### Admin Pages:
- ✅ Admin Dashboard (`/admin/dashboard`)
- ✅ Manage Matches (`/admin/matches`)
- ✅ Manage Users (`/admin/users`)
- ✅ Withdrawals (`/admin/withdrawals`)

### Public Pages:
- ✅ Landing Page (`/`)
- ✅ Login (`/login`)
- ✅ Signup (`/signup`)

## Customizing Mock Data

Want to change the fake data? Edit these files:

- **User & Stats:** `/lib/mockData.js` - Change `mockUser` and `mockDashboardStats`
- **Matches:** `/lib/mockData.js` - Edit `mockMatches` array
- **Leaderboard:** `/lib/mockData.js` - Modify `mockLeaderboard` array

## Important Notes

⚠️ **Mock Mode is for DESIGN PREVIEW ONLY**
- No real data is saved
- All actions are simulated
- API calls return fake data
- Works offline

⚠️ **The Mock Mode toggle only appears in development** (`npm run dev`)

⚠️ **To use the real backend:**
1. Disable Mock Mode
2. Set up MongoDB
3. Start the backend server
4. Configure the API URL in `.env.local`

## Troubleshooting

**Can't see the toggle button?**
- Make sure you're running in development mode (`npm run dev`)
- Check the bottom-right corner of the page
- Try refreshing the page

**Pages show "Not authenticated"?**
- Make sure Mock Mode is enabled
- Check browser console for errors
- Try clearing localStorage and re-enabling Mock Mode

**Still seeing errors?**
- Open browser DevTools (F12)
- Check the Console tab for error messages
- Make sure all dependencies are installed: `npm install`

## Going Back to Real Backend

When you're ready to connect to the real backend:

1. Click the toggle and disable Mock Mode
2. Set up your `.env.local` file:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
3. Start your backend server
4. Login with real credentials

---

**Happy designing! 🎨⚽**
