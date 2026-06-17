# 🎨 Mock Mode - View All Designs Without Backend

## 🚀 Quick Start (30 Seconds)

```bash
# 1. Start the server
cd /Users/rajak/Desktop/Siddhartha/Goalytics/frontend
npm run dev

# 2. Open browser
# Go to: http://localhost:3000

# 3. Click the gold button (🎨) in the bottom-right corner

# 4. Click "ENABLE MOCK MODE"

# Done! Browse all pages with fake data 🎉
```

---

## 📱 What You'll See

### When You Enable Mock Mode:

1. **Auto-login** as "Alex Martinez" (mock user)
2. **Auto-redirect** to the dashboard
3. **All pages work** with realistic fake data

### The Dashboard Shows:

```
Good morning, ALEX MARTINEZ
🔴 LIVE • FIFA World Cup 2026 · Group Stage

┌─────────────────────────────────────┐
│ 🏆 TOTAL POINTS                     │
│ 2,450 ← (animated counter!)         │
└─────────────────────────────────────┘

┌─────────────┬─────────────┬─────────────┐
│ Predictions │ Global Rank │ ...         │
│ 28          │ #42         │             │
└─────────────┴─────────────┴─────────────┘

TOP PLAYERS:
🥇 Sarah Johnson     ████████████████ 4,850
🥈 Michael Chen      ███████████████  4,620
🥉 Emma Williams     ██████████████   4,390
4  Alex Martinez ⭐  ████████         2,450 (you)
5  David Brown       ███████          2,180

NEXT MATCH:
🇧🇷 Brazil  VS  Argentina 🇦🇷
[MAKE YOUR PREDICTION →]
```

---

## 🗺️ All Available Pages

### 👤 User Pages (Start here!)

| Page | URL | What You'll See |
|------|-----|-----------------|
| **Dashboard** | `/user/dashboard` | Stats, rankings, upcoming matches |
| **Matches** | `/user/matches` | All 104 World Cup fixtures |
| **Predictions** | `/user/predictions` | Your prediction history |
| **Leaderboard** | `/user/leaderboard` | Global player rankings |
| **Profile** | `/user/profile` | Account settings |

### 👑 Admin Pages

| Page | URL | What You'll See |
|------|-----|-----------------|
| **Admin Dashboard** | `/admin/dashboard` | System overview |
| **Manage Matches** | `/admin/matches` | Edit match results |
| **Manage Users** | `/admin/users` | User management |
| **Withdrawals** | `/admin/withdrawals` | Handle payouts |

### 🌍 Public Pages

| Page | URL | What You'll See |
|------|-----|-----------------|
| **Landing** | `/` | Home page |
| **Login** | `/login` | Sign in form |
| **Signup** | `/signup` | Registration form |

---

## 🎮 The Toggle Button

### Location:
**Bottom-right corner** of every page

### What It Looks Like:
```
┌───────────────────────────────────┐
│ 🎨 DESIGN PREVIEW MODE            │
│ ────────────────────────────────  │
│ Using fake data to preview        │
│ designs without backend           │
│                                   │
│ [🔴 DISABLE MOCK MODE]            │
└───────────────────────────────────┘
```

### States:

**Collapsed:** Just a gold circle with 🎨  
**Expanded:** Full panel with enable/disable button  
**Hidden:** In production builds (doesn't affect deployed app)

---

## 🔧 Customizing Mock Data

Want different fake data? Edit this file:

**`/lib/mockData.js`**

```javascript
// Change user name and points
export const mockUser = {
  name: "Your Name Here",  // ← Change this
  points: 5000,           // ← Change this
};

// Add more matches
export const mockMatches = [
  {
    homeTeam: "Spain",
    awayTeam: "Germany",
    homeTeamFlag: "🇪🇸",
    awayTeamFlag: "🇩🇪",
    // ... add more
  }
];
```

---

## ⚠️ Important Notes

### What Mock Mode IS:
✅ For viewing and designing pages  
✅ Shows realistic fake data  
✅ Works offline, no backend needed  
✅ Quick preview of all designs  

### What Mock Mode is NOT:
❌ Not for testing real functionality  
❌ No data is saved  
❌ Predictions/changes are fake  
❌ Don't use in production  

---

## 🐛 Troubleshooting

### "I don't see the button!"
- Make sure you're running `npm run dev` (not `npm run build`)
- Check bottom-right corner of the page
- Try refreshing the browser

### "I get authentication errors"
- Make sure Mock Mode is enabled (button should show "DISABLE MOCK MODE")
- Try disabling and re-enabling mock mode
- Clear localStorage: `localStorage.clear()` in console, then re-enable

### "Pages are blank"
- Check browser console (F12) for errors
- Make sure `npm install` completed successfully
- Restart the dev server

### "Can't disable mock mode"
- Manually clear: Open browser console and run:
  ```javascript
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  location.href = '/';
  ```

---

## 🔄 Going Back to Real Backend

When you're ready to use the actual database:

### Step 1: Disable Mock Mode
Click the button → "DISABLE MOCK MODE"

### Step 2: Edit Mock Data Settings
Open `/lib/mockData.js` and change:
```javascript
export const MOCK_MODE = false;  // ← Set to false
```

### Step 3: Set Up Environment
Create `/frontend/.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Step 4: Start Backend
```bash
cd /Users/rajak/Desktop/Siddhartha/Goalytics/backend
npm start
```

### Step 5: Use Real Login
Login with actual user credentials from your database

---

## 📚 More Documentation

- **Quick Setup:** `QUICK-START.md` (4-step guide)
- **Detailed Guide:** `MOCK-MODE-GUIDE.md` (full documentation)
- **Testing:** `TEST-MOCK-MODE.md` (verification checklist)
- **Changes:** `../CHANGES-SUMMARY.md` (what was modified)

---

## ✅ Summary

```
┌──────────────────────────────────────────┐
│  Problem: Can't view pages without DB    │
├──────────────────────────────────────────┤
│  Solution: Mock Mode with fake data      │
├──────────────────────────────────────────┤
│  Result: View everything instantly! 🎉   │
└──────────────────────────────────────────┘
```

**1 command:** `npm run dev`  
**1 click:** Enable Mock Mode  
**All pages:** Working with realistic data  

---

**Happy designing! ⚽🎨**
