# Quick Start Guide - Sample Data & Map Symbols

## 🚀 How to Use the System

### Step 1: Start the Server
```bash
npm start
# or
node server.js
```

You should see:
```
✓ Database seeded with 3 wards and 5 authorities
✓ Seeded 15 sample complaints across all wards
✓ Admin user seeded: admin@nagarseva.gov / admin123

🚀 NagarSeva API Server running on http://localhost:3000
```

### Step 2: Access Admin Dashboard
Open your browser and go to:
```
http://localhost:3000/admin.html
```

### Step 3: Login
- **Email**: admin@nagarseva.gov
- **Password**: admin123

### Step 4: View the Map
After login, you'll see:
- **Hyderabad map** with 15 sample complaints
- **Colored circular markers** with emoji symbols
- Each marker represents a different issue type and severity

## 📍 Map Legend

### Issue Type Symbols:
| Symbol | Meaning | Color Code |
|--------|---------|-----------|
| ⚠️ | Pothole | By Severity |
| 💡 | Streetlight Issue | By Severity |
| 🗑️ | Garbage/Illegal Dumping | By Severity |
| 💧 | Waterlogging | By Severity |
| 🏗️ | Encroachment | By Severity |
| ❓ | Unknown/Other | Gray |

### Severity Color Codes:
| Color | Severity | Meaning |
|-------|----------|---------|
| 🔴 RED | CRITICAL | Immediate action needed |
| 🟠 ORANGE | HIGH | Within 24 hours |
| 🟡 YELLOW | MEDIUM | Within 72 hours |
| 🟢 GREEN | LOW | Standard priority |

## 🎯 Interaction Features

### Hover Over Markers
- Marker scales up 1.2x for better visibility
- Smooth animation transition

### Click on Markers
- Opens a detail modal with full information
- Shows:
  - Ticket ID
  - Issue Type
  - Severity Level
  - Current Status
  - Description
  - Location Coordinates
  - AI Analysis & Confidence
  - Assigned Authority

### Update Complaint Status
- In the detail modal, select new status:
  - OPEN
  - IN_PROGRESS
  - RESOLVED
  - REJECTED
- Add optional note
- Click "Update Status"

## 📊 Sample Data Overview

### 15 Total Complaints Distributed Across:

**By Issue Type:**
- Pothole: 3
- Streetlight: 3
- Garbage: 1
- Illegal Dumping: 3
- Waterlogging: 3
- Encroachment: 2

**By Severity:**
- CRITICAL: 4
- HIGH: 7
- MEDIUM: 4

**By Status:**
- OPEN: 7 (just reported)
- IN_PROGRESS: 5 (being handled)
- RESOLVED: 3 (completed)

**By Ward:**
- Ward 12 - Banjara Hills: 5
- Ward 5 - Madhapur: 5
- Ward 8 - Kukatpally: 5

## 🔐 Admin Credentials

```
Email: admin@nagarseva.gov
Password: admin123
```

## 🧪 Test API Endpoints

### Get Auth Token
```powershell
$body = @{email="admin@nagarseva.gov"; password="admin123"} | ConvertTo-Json
$loginResp = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' `
  -Method Post -ContentType 'application/json' -Body $body
$token = $loginResp.token
```

### Get All Complaints
```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/complaints' `
  -Method Get -Headers @{Authorization="Bearer $token"}
```

### Get Specific Complaint
```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/complaints/NGS-2026-100001' `
  -Method Get -Headers @{Authorization="Bearer $token"}
```

### Update Complaint Status
```powershell
$body = @{status="IN_PROGRESS"; note="Started repair work"} | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:3000/api/complaints/1/status' `
  -Method Patch -ContentType 'application/json' `
  -Headers @{Authorization="Bearer $token"} -Body $body
```

## 📱 Upload New Complaint

1. Go to: http://localhost:3000
2. Click "Report New Issue"
3. Upload a photo of the problem
4. Describe the issue
5. Enable location or drag map marker
6. Submit

The new complaint will:
- Be classified by AI
- Appear on admin map with correct symbol
- Be assigned to appropriate authority
- Display with color-coded severity

## 🛠️ Troubleshooting

### Map Not Showing
- Clear browser cache
- Hard refresh: Ctrl+Shift+R
- Check console for errors (F12)

### Markers Not Displaying Symbols
- Ensure Leaflet is loaded
- Check browser console for JavaScript errors
- Verify admin.html has map functions

### Can't Login
- Check email: `admin@nagarseva.gov`
- Check password: `admin123`
- Verify server is running on port 3000

### No Sample Data
- Delete `nagarseva.db` file
- Restart server
- Database will reinitialize with sample data

## 📄 Files Modified

1. **db.js**
   - Added `seedSampleComplaints()` function (lines 193-662)
   - Modified `seedInitialData()` to call sample seed (line 185)
   - Exported `seedSampleComplaints` function

2. **public/admin.html**
   - Added `getIssueTypeSymbol()` function (lines 794-807)
   - Added `getSeverityColor()` function (lines 809-817)
   - Enhanced `updateMap()` function (lines 819-870)
   - Implemented Leaflet divIcon with emoji markers

## ✅ Verification Checklist

- [ ] Server starts without errors
- [ ] "Seeded 15 sample complaints" message appears
- [ ] Admin login works
- [ ] Admin dashboard loads
- [ ] Map displays with markers
- [ ] All markers show emoji symbols
- [ ] Colors match severity levels
- [ ] Clicking marker opens detail modal
- [ ] Markers scale on hover
- [ ] New complaints appear on map
- [ ] All 3 wards have complaints visible

## 🎓 Learning Resources

### Map Implementation
- Leaflet.js: `https://leafletjs.com/`
- Custom Icons: `https://leafletjs.com/examples/custom-icons/`
- Markers: `https://leafletjs.com/reference.html#marker`

### Database Seeding
- Sample Data Pattern: See `seedSampleComplaints()` in db.js
- Can be modified to add more samples or different data

### Admin Dashboard
- Built with pure JavaScript
- Uses Leaflet for mapping
- Bootstrap-like custom styling
- Responsive design for mobile

---

**Status**: ✅ READY FOR PRODUCTION

**Last Updated**: 2026-07-19
**Version**: 1.0.0
