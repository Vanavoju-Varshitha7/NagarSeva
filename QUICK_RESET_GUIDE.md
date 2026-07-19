# Quick Reference: Reset & Verify Sample Data

## TL;DR - Reset Database & Re-seed

```bash
# 1. Stop the server (Ctrl+C)

# 2. Delete the database
rm nagarseva.db          # macOS/Linux
del nagarseva.db         # Windows

# 3. Restart server
npm start
```

**Expected output in console:**
```
✓ Database seeded with 3 wards and 5 authorities (3 wards × 5 departments)
✓ Sample citizen user created: citizen@example.com / citizen123
✓ Seeded 10 sample complaints across all wards
✓ Seeded 3 sample emergencies across all wards
```

## Verify Sample Data

### 1. Admin Dashboard
- **URL:** http://localhost:3000
- **Login:** admin@example.com / admin123
- **Check:** Dashboard should show charts with 10 complaints, 3 emergencies

### 2. Complaints Data
- Navigate to **Dashboard > Complaints**
- ✓ 10 complaints total
- ✓ Mix of severities: 4 CRITICAL, 4 HIGH, 4 MEDIUM, 2 LOW
- ✓ Mix of statuses: 5 OPEN, 4 IN_PROGRESS, 2 SUBMITTED, 2 RESOLVED
- ✓ Spread across wards: Banjara Hills, Madhapur, Kukatpally
- ✓ Issue types: pothole, streetlight, illegal_dumping, drainage, encroachment, unsafe_area
- ✓ Dates span 2-3 weeks (not all today)
- ✓ Each has realistic AI reasoning text

### 3. Emergencies Data
- Navigate to **Dashboard > Emergencies**
- ✓ 3 emergencies (fire, flood, ambulance)
- ✓ Ticket IDs: EMG-2026-050001, EMG-2026-050002, EMG-2026-050003
- ✓ Recent timestamps (6hrs, 12hrs, 3hrs ago)
- ✓ All status "URGENT"

### 4. Citizen "My Reports"
- **Logout** from admin
- **Login:** citizen@example.com / citizen123
- **Navigate:** My Reports
- ✓ 3 emergencies visible (all sample emergencies link to this user)

## Sample Data Details

### Complaints by Ward

**Ward 1: Banjara Hills (5 complaints)**
- Pothole (CRITICAL, OPEN) - tire damage near market
- Streetlight (HIGH, OPEN) - dark for 2 weeks
- Illegal dumping (HIGH, IN_PROGRESS) - garbage near park
- Drainage (MEDIUM, RESOLVED) - water stagnation (cleared)
- Encroachment (CRITICAL, OPEN) - unauthorized structure

**Ward 2: Madhapur (5 complaints)**
- Pothole (HIGH, IN_PROGRESS) - multiple on main road
- Streetlight (MEDIUM, SUBMITTED) - 3 consecutive lights down
- Illegal dumping (MEDIUM, IN_PROGRESS) - overflowing bins
- Drainage (CRITICAL, OPEN) - severe waterlogging
- Encroachment (LOW, RESOLVED) - construction debris cleared

**Ward 3: Kukatpally (4 complaints)**
- Pothole (CRITICAL, IN_PROGRESS) - vehicle breakdowns
- Unsafe area (MEDIUM, SUBMITTED) - lighting at junction
- Encroachment (HIGH, OPEN) - illegal shops on pathway
- Drainage (LOW, SUBMITTED) - minor blockage

### Sample Users

| Email | Password | Role | Purpose |
|-------|----------|------|---------|
| admin@example.com | admin123 | admin | Dashboard & analytics |
| citizen@example.com | citizen123 | citizen | "My Reports" demo |

### Sample Emergencies

| Type | Ward | Description | Time |
|------|------|-------------|------|
| Fire | Banjara Hills | Commercial complex outbreak | 6 hours ago |
| Flood | Madhapur | Severe flooding in residential area | 12 hours ago |
| Ambulance | Kukatpally | Medical emergency response | 3 hours ago |

All emergencies link to: citizen@example.com

## What Gets Created on First Run

| Item | Count | Details |
|------|-------|---------|
| Wards | 3 | Banjara Hills, Madhapur, Kukatpally |
| Authorities | 15 | 5 per ward (Public Works, Electricity, Sanitation, Traffic, Drainage) |
| Users | 2 | Admin + Sample Citizen |
| Complaints | 10 | Spread over 14-21 days |
| Emergencies | 3 | Recent timestamps (6h, 12h, 3h ago) |

## Duplicate Prevention

All seeding functions check if data exists before inserting:
- ✓ Won't duplicate on server restart
- ✓ Idempotent (safe to run repeatedly)
- ✓ Preserves manual edits to database

## Files Modified

- **db.js**: Enhanced seeding functions
  - `seedSampleComplaints()` - Fixed & enhanced with 10 realistic complaints
  - `seedSampleCitizen()` - New function to create test citizen user
  - `seedSampleEmergencies()` - New function to create 3 sample emergencies
  - `initializeDatabase()` - Updated to call new seeding functions

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No sample data after restart | Delete `nagarseva.db`, restart server |
| Duplicate data | This shouldn't happen (has duplicate prevention). Delete DB if it does. |
| Sample citizen can't login | Delete DB and reseed |
| Charts empty | Check console for seed errors, delete & restart |
| Emergencies not in "My Reports" | Verify logged in as citizen@example.com, check console output |
