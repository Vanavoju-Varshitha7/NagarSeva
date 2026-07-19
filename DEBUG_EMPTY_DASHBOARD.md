# 🔍 Debug Guide: Empty Admin Dashboard

Your admin dashboard shows "0" for all stats and "Error loading complaints" even though seed data should exist. Follow this guide to debug end-to-end.

## Step 1: Check if Seed Data Actually Exists in Database

### Run the Diagnostic Script
```bash
node diagnose-db.js
```

This will:
- ✅ Count complaints in database (should show ~14)
- ✅ Count emergencies (should show ~3)
- ✅ List sample complaints and emergencies
- ✅ Give diagnosis with exact solution

### What the Output Tells You

**If Complaints = 0:**
```
❌ PROBLEM: No complaints in database!
Possible causes:
1. seedSampleComplaints() never ran
2. seedSampleComplaints() ran but silently failed
3. Database was empty when seeding ran, but seeding check prevented it
4. Wards or authorities don't exist (required for complaints)
```

**If Complaints >= 14:**
```
✅ SUCCESS: Sample data is in database!
Found 14 complaints as expected
If still showing error, check: browser console, API response
```

---

## Step 2: Fix the Database (If No Seed Data)

### Option A: Fresh Reset (Recommended)
```bash
# 1. Stop the server
Ctrl+C

# 2. Delete the database
rm nagarseva.db          # macOS/Linux
del nagarseva.db         # Windows

# 3. Restart the server
npm start

# 4. Watch console for seed messages:
# ✓ Database seeded with 3 wards...
# ✓ Sample citizen user created...
# ✓ Seeded 10 sample complaints...
# ✓ Seeded 3 sample emergencies...

# 5. Run diagnostic again
node diagnose-db.js
```

### Option B: Force Reseed Without Deleting Database
This is NOT recommended, but if you want to preserve some data:

1. Add this to your server.js after imports:
```javascript
// TEMPORARY: Force reseed
import { seedSampleComplaints, seedSampleEmergencies, seedSampleCitizen } from './db.js';

// Uncomment these lines temporarily:
// seedSampleCitizen();
// seedSampleComplaints();
// seedSampleEmergencies();
```

2. Restart server
3. Comment out those lines again
4. Restart server again

**Note:** This can cause issues if data already exists. Option A is safer.

---

## Step 3: Check Server Console Output

After starting the server, watch for these messages:

✅ **Good Output** (seed data was created):
```
📊 DATABASE SEED STATUS ON STARTUP:
   ├─ Wards: 3
   ├─ Users: 2
   ├─ Complaints: 14 (should be ~14)
   └─ Emergencies: 3 (should be ~3)
```

❌ **Bad Output** (seed data is missing):
```
📊 DATABASE SEED STATUS ON STARTUP:
   ├─ Wards: 3
   ├─ Users: 2
   ├─ Complaints: 0 (should be ~14)   ← PROBLEM!
   └─ Emergencies: 0 (should be ~3)    ← PROBLEM!
⚠️  WARNING: No complaints in database! Seed data may have failed.
```

If you see the bad output, see **Step 2: Fix the Database** above.

---

## Step 4: Check Browser Console for API Errors

Even if seed data exists, the dashboard might show "Error loading complaints" due to API issues.

### Check Browser Console (F12)

1. **Open DevTools:** Press `F12`
2. **Go to Console tab**
3. **Refresh page** (Ctrl+R or Cmd+R)
4. **Look for these messages:**

✅ **Good Console Output:**
```
[ADMIN] Starting loadComplaints...
[ADMIN] Response status: 200
[ADMIN] Response ok: true
[ADMIN] Raw data received: {success: true, count: 14, ...}
[ADMIN] Complaints count: 14
```

❌ **Bad Console Output** (examples):
```
[ADMIN] Response status: 401
→ PROBLEM: Unauthorized. Token issue.
  Solution: Logout and login again

[ADMIN] Response status: 500
→ PROBLEM: Server error
  Check server console for details

[ADMIN] Load error: Failed to load complaints
→ PROBLEM: Network or parsing error
  Check Network tab (see below)
```

### Check Network Tab

1. **Open DevTools:** Press `F12`
2. **Go to Network tab**
3. **Refresh page** (Ctrl+R)
4. **Find the request to `/api/complaints`**
5. **Click on it to see:**
   - **Request headers:** Should have `Authorization: Bearer {token}`
   - **Response status:** Should be 200
   - **Response body:** Should show array of complaints
   - **Response time:** Should be fast (<100ms)

❌ **Common Network Issues:**

| Status | Problem | Solution |
|--------|---------|----------|
| 401 | Not authenticated | Logout/login again |
| 403 | Forbidden (not admin) | Check user role in localStorage |
| 404 | Endpoint not found | Check server is running |
| 500 | Server error | Check server console |
| No response | Network blocked | Check firewall/CORS |

---

## Step 5: Check Server Console for API Errors

Monitor the server console while you refresh the admin dashboard:

✅ **Good Server Output:**
```
[API] GET /api/complaints - Retrieved 14 complaints
```

❌ **Bad Server Output:**
```
[API] GET /api/complaints - Retrieved 0 complaints
⚠️  WARNING: No complaints found! Database may be empty.
```

---

## Complete Debugging Checklist

### Phase 1: Verify Database Has Data
- [ ] Run `node diagnose-db.js`
- [ ] Check if complaints count > 0
- [ ] Check if emergencies count > 0
- [ ] Note any errors

### Phase 2: Check Server Logs
- [ ] Restart server: `npm start`
- [ ] Look for seed messages in console
- [ ] Look for status messages on startup
- [ ] Copy any error messages

### Phase 3: Test API Directly (curl)
```bash
# First, get a token by logging in via UI
# Then test the API:

curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/api/complaints

# Expected output: JSON with complaints array
```

### Phase 4: Check Browser Console
- [ ] Open DevTools (F12)
- [ ] Refresh page (Ctrl+R)
- [ ] Look for [ADMIN] messages
- [ ] Check for errors
- [ ] Check Network tab for /api/complaints request

### Phase 5: Check User Authentication
- [ ] Open DevTools
- [ ] Go to Application → Storage → LocalStorage
- [ ] Check if `token` exists
- [ ] Check if `user` exists with role = 'admin'
- [ ] If missing: logout and login again

---

## Solutions by Symptom

### Symptom: "Error loading complaints" + API returns 0 records

```
Database empty → No API results → Dashboard shows error

SOLUTION:
1. node diagnose-db.js  (confirms complaints = 0)
2. rm nagarseva.db      (delete database)
3. npm start             (restart server)
4. Wait for seed messages in console
5. Refresh browser
```

### Symptom: "Error loading complaints" + API returns 500 error

```
SOLUTION:
1. Check server console for error message
2. Look for getAllComplaints function errors in server.js
3. Make sure db.js exported getAllComplaints
4. Check db.js for syntax errors
5. Restart server with: npm start
```

### Symptom: Stats show 0 but table shows "Loading..."

```
SOLUTION (Frontend loading issue):
1. Open browser DevTools (F12)
2. Go to Network tab
3. Check if /api/complaints request completed
4. If hung: Check server is running
5. If 200 response but no data: Check response body in Network tab
6. Try hard refresh: Ctrl+Shift+R
```

### Symptom: Authenticated but getting 403 Forbidden

```
SOLUTION (Permission issue):
1. Logout: Click Log Out button
2. Open DevTools
3. Clear localStorage:
   localStorage.clear()
4. Refresh page
5. Login again: admin@example.com / admin123
6. Verify in DevTools that user.role = 'admin'
```

---

## Emergency Reset Procedure

If nothing works, do a complete reset:

```bash
# 1. Stop server
Ctrl+C

# 2. Delete database
rm nagarseva.db

# 3. Clear browser cache/storage
# Open DevTools (F12)
# Application → Storage → Clear Site Data

# 4. Restart server
npm start

# 5. Wait for all seed messages
# Check console shows:
# ✓ Database seeded with 3 wards...
# ✓ Seeded 10 sample complaints...

# 6. Refresh browser
Ctrl+R

# 7. If still broken, restart browser completely
# Close browser, reopen, try again
```

---

## Key Files and What They Do

| File | Purpose | What to Check |
|------|---------|---------------|
| db.js | Database layer, seeding | Look for `seedSampleComplaints()` function, check for errors in console |
| server.js | API endpoints | Look for `GET /api/complaints` endpoint, check for 500 errors |
| public/admin.html | Dashboard frontend | Look for `[ADMIN]` console messages, check Network tab |
| diagnose-db.js | Database diagnostic tool | Run this to check if complaints exist |
| nagarseva.db | SQLite database file | Delete this to force fresh seed data |

---

## Red Flags & Solutions

| Red Flag | Meaning | Solution |
|----------|---------|----------|
| No seed messages on startup | Seeding never ran | Delete nagarseva.db and restart |
| Complaints = 0 in diagnose-db | Data didn't seed | Delete db and restart |
| API returns 500 | Server error | Check getAllComplaints function in db.js |
| API returns 403 | Not authorized | Logout and login again |
| Console shows "Failed to load complaints" | Fetch error | Check Network tab, check Authorization header |
| Table stuck on "Loading..." | Frontend hung | Check Network tab, may need hard refresh |

---

## Still Stuck?

1. **Run diagnostic:** `node diagnose-db.js`
2. **Note the output:** Copy the exact messages
3. **Check server console:** Look for errors
4. **Check browser console:** Look for [ADMIN] errors
5. **Delete and reset:** `rm nagarseva.db && npm start`
6. **Hard refresh browser:** Ctrl+Shift+R
7. **Clear storage:** DevTools → Application → Clear Site Data

If still broken after all this, check:
- Is Node 22+ installed? (`node --version`)
- Is port 3000 available?
- Are there any other errors in server console?
- Does `npm start` complete without errors?

---

## Success Indicators

✅ **You'll know it's working when:**

1. **diagnose-db.js shows:**
   ```
   ✅ SUCCESS: Sample data is in database!
   Found 14 complaints as expected
   ```

2. **Server console shows:**
   ```
   📊 DATABASE SEED STATUS ON STARTUP:
      ├─ Wards: 3
      ├─ Users: 2
      ├─ Complaints: 14
      └─ Emergencies: 3
   [API] GET /api/complaints - Retrieved 14 complaints
   ```

3. **Browser console shows:**
   ```
   [ADMIN] Complaints count: 14
   ```

4. **Admin dashboard shows:**
   - Stats: "14" total reports
   - Stats: "4" critical/emergency
   - Stats: "4" in progress
   - Table: Populated with complaints
   - Latest Incidents: Shows 10 incidents

🎉 **You're done!**
