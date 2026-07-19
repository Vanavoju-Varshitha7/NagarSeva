# Database Seeding & Reset Guide

## Overview

The database seeding logic has been enhanced to populate the admin dashboard with realistic demo data on first startup. The system automatically:

1. Creates 10 sample complaints across 3 wards with realistic data spread over 2-3 weeks
2. Creates 1 sample citizen user for demo purposes
3. Creates 3 sample emergency alerts (fire, flood, ambulance)
4. Links all emergencies to the sample citizen user
5. Prevents duplicate data on server restart (idempotent seeding)

## Sample Data Created

### Sample Complaints (10 total)
Located across 3 wards with realistic distribution:

| Ward | Issue Type | Severity | Status | Description |
|------|-----------|----------|--------|-------------|
| Banjara Hills | pothole | CRITICAL | OPEN | Large pothole causing tire damage |
| Banjara Hills | streetlight | HIGH | OPEN | Non-functioning streetlight (2 weeks) |
| Banjara Hills | illegal_dumping | HIGH | IN_PROGRESS | Garbage near community park |
| Banjara Hills | drainage | MEDIUM | RESOLVED | Water stagnation after rain (cleared) |
| Banjara Hills | encroachment | CRITICAL | OPEN | Unauthorized structure on road |
| Madhapur | pothole | HIGH | IN_PROGRESS | Multiple potholes on main road |
| Madhapur | streetlight | MEDIUM | SUBMITTED | 3 consecutive streetlights down |
| Madhapur | illegal_dumping | MEDIUM | IN_PROGRESS | Overflowing garbage bins |
| Madhapur | drainage | CRITICAL | OPEN | Severe waterlogging in residential area |
| Madhapur | encroachment | LOW | RESOLVED | Construction debris cleared |
| Kukatpally | pothole | CRITICAL | IN_PROGRESS | Vehicle breakdowns reported |
| Kukatpally | unsafe_area | MEDIUM | SUBMITTED | Lighting issue at junction |
| Kukatpally | encroachment | HIGH | OPEN | Illegal shops on public pathway |
| Kukatpally | drainage | LOW | SUBMITTED | Minor blockage (routine maintenance) |

**Status Distribution:**
- OPEN: 5 complaints
- IN_PROGRESS: 4 complaints
- SUBMITTED: 2 complaints
- RESOLVED: 2 complaints

**Severity Distribution:**
- CRITICAL: 4
- HIGH: 4
- MEDIUM: 4
- LOW: 2

**Features:**
- Each complaint has realistic AI reasoning text
- Confidence scores (0.81-0.96)
- Real Hyderabad coordinates
- Dates spread over last 14-21 days for chart trends

### Sample Citizen User
```
Name: Test Citizen
Email: citizen@example.com
Password: citizen123
Role: citizen
```

Use this to log in and see "My Reports" populated with sample emergencies.

### Sample Emergencies (3 total)
```
1. Fire - Commercial complex, Banjara Hills (6 hours ago)
2. Flood - Low-lying area, Madhapur (12 hours ago)
3. Ambulance - Residential area, Kukatpally (3 hours ago)
```

All linked to the sample citizen user.

---

## How to Reset & Re-seed the Database

### Option 1: Manual Database Reset (Recommended)

1. **Stop the server** (Ctrl+C)

2. **Delete the database file:**
   ```bash
   rm nagarseva.db
   # or on Windows:
   del nagarseva.db
   ```

3. **Restart the server:**
   ```bash
   npm start
   # or
   node server.js
   ```

The database will be automatically recreated with fresh seed data on startup.

### Option 2: Keep Admin User, Reset Everything Else

If you want to keep the admin account but reset all complaints and emergencies:

```bash
# Delete database entirely and restart (simplest approach)
rm nagarseva.db
npm start
```

Then log back in with:
- **Email:** admin@example.com  
- **Password:** admin123

---

## How to Verify Sample Data in Admin Dashboard

### 1. Start the Server
```bash
npm start
```

Expected console output:
```
✓ Database seeded with 3 wards and 5 authorities (3 wards × 5 departments)
✓ Sample citizen user created: citizen@example.com / citizen123
✓ Seeded 10 sample complaints across all wards
✓ Seeded 3 sample emergencies across all wards
```

### 2. Log In to Admin Dashboard

**URL:** `http://localhost:3000` (or your configured port)

**Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

### 3. Verify Complaints on Dashboard

Navigate to **Dashboard > Complaints** and check:

✅ **Analytics Charts should show:**
- Complaints timeline over past 3 weeks
- Severity distribution (pie chart with 4 CRITICAL, 4 HIGH, 4 MEDIUM, 2 LOW)
- Issue type breakdown (pothole, streetlight, encroachment, illegal_dumping, drainage, unsafe_area)
- Status distribution (OPEN, IN_PROGRESS, SUBMITTED, RESOLVED)
- Authority workload by department

✅ **Complaints List should display:**
- 10 total complaints
- Mix of severities (filter by CRITICAL, HIGH, MEDIUM, LOW works)
- Mix of statuses (filter by OPEN, IN_PROGRESS, etc. works)
- Real ward assignments
- Dates spread over 2-3 weeks (not all "today")

✅ **Each complaint should have:**
- Unique ticket ID (NGS-2026-100001, NGS-2026-100002, etc.)
- Realistic description
- AI reasoning text
- Confidence score
- Ward and authority information

### 4. Verify Emergencies on Dashboard

Navigate to **Dashboard > Emergencies** and check:

✅ **Emergency List should show:**
- 3 sample emergencies (fire, flood, ambulance)
- Ticket IDs (EMG-2026-050001, EMG-2026-050002, etc.)
- Recent timestamps
- All marked as "URGENT" status
- Different ward locations

### 5. Verify Citizen "My Reports"

**Log in as the Sample Citizen:**

1. Click **Logout** (top right)
2. Log in with:
   - Email: `citizen@example.com`
   - Password: `citizen123`

3. Navigate to **My Reports** and verify:
   - ✅ 3 sample emergencies appear (linked to this user)
   - ✅ Each emergency shows full details

---

## What Happens on Each Server Restart?

**First startup (database doesn't exist):**
- ✓ Database created
- ✓ Schema initialized (wards, authorities, complaints, users, emergencies tables)
- ✓ 3 wards seeded
- ✓ 5 authorities per ward
- ✓ Admin user created
- ✓ 10 sample complaints inserted
- ✓ 1 sample citizen user created
- ✓ 3 sample emergencies created

**Subsequent restarts (database exists):**
- ℹ Existing data preserved
- ℹ No duplicate data inserted (all seeding functions check if data exists first)
- ℹ Complaints, emergencies, and citizen user remain unchanged

---

## Accessing Sample Data Programmatically

All sample data follows realistic patterns suitable for demonstration:

### Query Sample Complaints
```javascript
import { getAllComplaints } from './db.js';

// Get all complaints
const allComplaints = getAllComplaints();

// Filter by severity
const critical = getAllComplaints({ severity: 'CRITICAL' });

// Filter by status
const open = getAllComplaints({ status: 'OPEN' });

// Filter by ward
const wardComplaints = getAllComplaints({ ward_id: 1 });
```

### Query Sample Emergencies
```javascript
import { getEmergenciesByUserId, getAllEmergencies } from './db.js';

// Get citizen's emergencies
const citizenEmergencies = getEmergenciesByUserId(2); // Sample citizen typically gets ID 2

// Get all emergencies
const allEmergencies = getAllEmergencies();
```

---

## Troubleshooting

### Issue: No sample data appears after restart
**Solution:** 
1. Check console output for error messages
2. Delete `nagarseva.db` and restart
3. Verify db.js syntax is correct (no errors in seeding functions)

### Issue: Duplicate data appearing
**Solution:**
- This shouldn't happen as all seeding functions check for existing data first
- If it does occur, delete `nagarseva.db` and restart fresh

### Issue: Sample citizen can't log in
**Solution:**
1. Verify user was created: Check console for `✓ Sample citizen user created`
2. Try admin login first to confirm database is working
3. Delete and reseed if needed

### Issue: Emergencies not showing in citizen's "My Reports"
**Solution:**
1. Verify you're logged in as: `citizen@example.com`
2. Check console output confirms emergencies were seeded
3. Delete `nagarseva.db` and restart

---

## Manual Data Cleanup

If you want to keep the database but clear specific data:

```bash
# In Node REPL or test script:
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('./nagarseva.db');

// Clear all complaints
db.exec('DELETE FROM complaints');
db.exec('DELETE FROM status_history');

// Clear all emergencies
db.exec('DELETE FROM emergencies');

// Clear test citizen (but keep admin)
db.exec("DELETE FROM users WHERE email = 'citizen@example.com'");
```

---

## Notes for Demo/Presentation

✅ **Ready for demo:** The sample data is fully populated and realistic
✅ **Charts will show trends:** Data is spread over 2-3 weeks with realistic patterns
✅ **Test user credentials:** Use sample citizen account to show "My Reports" feature
✅ **Multiple severities:** Shows critical incidents, active work, and resolved cases
✅ **Geographic variety:** Complaints spread across 3 realistic Hyderabad wards
