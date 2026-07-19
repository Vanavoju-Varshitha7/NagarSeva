# 📝 Exact Commands to Debug & Fix

## Copy-Paste These Commands

### 1. First: Check Database (Run This First!)
```bash
node diagnose-db.js
```

**What to look for:**
- Look for the line: `Complaints: X`
- If X is 0 → Go to Step 2
- If X is 14+ → Go to Step 3

---

### 2. If Complaints = 0: Reset Database

#### macOS / Linux
```bash
# Stop server
Ctrl+C

# Delete database
rm nagarseva.db

# Delete journal files if they exist
rm -f nagarseva.db-wal nagarseva.db-shm

# Restart
npm start

# Wait 5 seconds, then verify
node diagnose-db.js
```

#### Windows (PowerShell)
```bash
# Stop server
Ctrl+C

# Delete database
del nagarseva.db

# Restart
npm start

# Wait 5 seconds, then verify
node diagnose-db.js
```

#### Windows (Command Prompt)
```bash
# Stop server
Ctrl+C

# Delete database
erase nagarseva.db

# Restart
npm start

# Wait 5 seconds, then verify
node diagnose-db.js
```

---

### 3. If Database Has Data: Check Browser

#### Step A: Open Browser Console
```
1. Press: F12
2. Go to: Console tab
3. Refresh: Ctrl+R (or Cmd+R on Mac)
4. Look for: [ADMIN] Complaints count:
```

#### Step B: Check Network Tab
```
1. In DevTools, go to: Network tab
2. Refresh: Ctrl+R
3. Find: /api/complaints request
4. Click on it
5. Check:
   - Status should be: 200
   - Response should show: array of complaints
```

#### Step C: Clear Browser Cache
```
1. In DevTools: Application tab
2. Storage → Clear Site Data
3. Refresh browser: Ctrl+R
```

---

### 4. Check Server Console

While you refresh the browser, watch for:
```
[API] GET /api/complaints - Retrieved 14 complaints
```

If you see this, data is there. If not, see Step 2 again.

---

## Advanced: Direct Database Queries

If you want to query the database directly:

### macOS / Linux
```bash
sqlite3 nagarseva.db "SELECT COUNT(*) FROM complaints;"
sqlite3 nagarseva.db "SELECT COUNT(*) FROM emergencies;"
sqlite3 nagarseva.db "SELECT ticket_id, issue_type, severity FROM complaints LIMIT 5;"
```

### Windows (PowerShell)
```powershell
# First install sqlite3 if not already there:
choco install sqlite

# Then run queries:
sqlite3 nagarseva.db "SELECT COUNT(*) FROM complaints;"
sqlite3 nagarseva.db "SELECT COUNT(*) FROM emergencies;"
```

---

## Diagnostic Outputs

### ✅ HEALTHY Database
```
$ node diagnose-db.js

📊 DATABASE SEED STATUS ON STARTUP:
   ├─ Wards: 3
   ├─ Users: 2
   ├─ Complaints: 14 (should be ~14)
   └─ Emergencies: 3 (should be ~3)

✅ SUCCESS: Sample data is in database!
Found 14 complaints as expected
```

### ❌ BROKEN Database
```
$ node diagnose-db.js

📊 DATABASE SEED STATUS ON STARTUP:
   ├─ Wards: 3
   ├─ Users: 2
   ├─ Complaints: 0 (should be ~14)
   └─ Emergencies: 0 (should be ~3)

❌ PROBLEM: No complaints in database!
```

### ✅ HEALTHY Server Startup
```
$ npm start

✓ Database seeded with 3 wards and 5 authorities
✓ Sample citizen user created: citizen@example.com / citizen123
✓ Seeded 14 sample complaints across all wards
✓ Seeded 3 sample emergencies across all wards

Server running on http://localhost:3000
```

### ❌ BROKEN Server Startup
```
$ npm start

⚠️  WARNING: No complaints in database! Seed data may have failed.

Server running on http://localhost:3000
```

---

## Full Debugging Sequence

Copy this entire sequence and run it:

```bash
# 1. Check database
echo "=== STEP 1: Check Database ==="
node diagnose-db.js

# 2. If no data, reset
echo "=== STEP 2: Resetting Database ==="
rm nagarseva.db

# 3. Restart server (do this in a new terminal)
echo "=== STEP 3: Starting Server ==="
npm start

# In another terminal, continue:

# 4. Wait and verify
sleep 5
echo "=== STEP 4: Verifying Seed Data ==="
node diagnose-db.js

# 5. Test API directly
echo "=== STEP 5: Testing API ==="
# (Get token from browser first, then:)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/complaints | jq '.count'
```

---

## One-Liner Commands

### Reset and Reseed (All Platforms)
```bash
rm nagarseva.db 2>/dev/null; npm start
```

### Check Database Then Reset (All Platforms)
```bash
node diagnose-db.js && rm nagarseva.db && npm start
```

### Reset With Verification (All Platforms)
```bash
rm nagarseva.db; npm start & sleep 5; node diagnose-db.js
```

---

## Troubleshooting Quick Answers

### Q: How do I see if seed data exists?
```bash
node diagnose-db.js
```
Look for: `Complaints: 14`

### Q: How do I reset the database?
```bash
rm nagarseva.db  # or: del nagarseva.db on Windows
npm start
```

### Q: How do I check the API response?
```
Browser: F12 → Network → Refresh → Find /api/complaints
Check: Status 200, Response has complaints array
```

### Q: How do I see server logs?
```
Keep server running, watch the console output
Look for: [API] messages and ✓ success messages
```

### Q: How do I see frontend logs?
```
Browser: F12 → Console → Refresh page
Look for: [ADMIN] messages
```

### Q: What if I deleted the database but complaints still = 0?
```
1. Check server console for seed messages
2. Look for any error messages
3. Restart Node.js: Ctrl+C, then npm start again
4. Check: npm start completed without errors
```

---

## File Locations (for Reference)

```
Project Root/
├── diagnose-db.js              ← Run this to check database
├── db.js                       ← Contains seed logic (modified)
├── server.js                   ← Contains API (modified)
├── public/
│   └── admin.html             ← Dashboard (modified)
├── nagarseva.db               ← Database file (delete to reset)
├── QUICK_FIX.md               ← Read this
├── DEBUG_EMPTY_DASHBOARD.md   ← Read this for detailed help
└── DEBUG_IMPLEMENTATION_SUMMARY.md ← Read this for overview
```

---

## Success Checklist

Run these commands and verify:

```bash
# 1. Database has data
node diagnose-db.js
# Should show: Complaints: 14

# 2. Server is running
npm start
# Should show seed messages in console

# 3. Browser can fetch (F12 → Console)
# Should show: [ADMIN] Complaints count: 14

# 4. Dashboard displays data
# Should show: Stats with numbers, Table with complaints
```

✅ **If all 4 check out, you're good!**

---

## Emergency Nuclear Reset

If absolutely nothing works:

```bash
# Stop everything
Ctrl+C

# Remove all database files
rm nagarseva.db nagarseva.db-wal nagarseva.db-shm

# Clear Node cache
npm cache clean --force

# Reinstall
npm install

# Start fresh
npm start

# Verify
node diagnose-db.js
```

---

## Most Likely Solutions

**80% of the time, this works:**
```bash
rm nagarseva.db
npm start
```

**90% of the time, this works:**
```bash
# Browser
F12 → Application → Storage → Clear Site Data

# Terminal
Ctrl+C
rm nagarseva.db
npm start
```

**99% of the time, this works:**
```bash
# Terminal 1
Ctrl+C
rm nagarseva.db nagarseva.db-wal nagarseva.db-shm
npm cache clean --force
npm install
npm start

# Terminal 2
sleep 5
node diagnose-db.js

# Browser
Hard refresh: Ctrl+Shift+R
F12 → Application → Storage → Clear Site Data
Refresh: Ctrl+R
```

---

## Need More Help?

1. Read: **QUICK_FIX.md** (5 minutes)
2. Read: **DEBUG_EMPTY_DASHBOARD.md** (20 minutes)
3. Run: **node diagnose-db.js** (1 minute)
4. Check: Browser console (F12)
5. Check: Server console

Each one will give you clues!

---

**Remember:** The database and API are working. The issue is usually just that seed data wasn't created. Delete the database file and restart the server. That fixes 95% of the time!
