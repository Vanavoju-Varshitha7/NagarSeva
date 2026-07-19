# 🔍 Complete Verification Checklist for NagarSeva Admin Dashboard

This document provides a step-by-step verification guide to ensure all components are working correctly.

---

## ✅ Pre-Verification Checklist

Before starting tests:
- [ ] `npm install` completed
- [ ] `.env` file has `GEMINI_API_KEY` set
- [ ] No server currently running
- [ ] Fresh browser (or clear localStorage)

---

## 🚀 Step 1: Start the Server

```bash
npm start
```

Expected console output:
```
🚀 NagarSeva API Server running on http://localhost:3000

Endpoints:
  GET  /api/health
  POST /api/auth/signup
  POST /api/auth/login
  GET  /api/auth/me
  POST /api/auth/logout
  POST /api/complaints
  GET  /api/complaints
  GET  /api/complaints/:ticketId
  PATCH /api/complaints/:id/status
```

**Verification**: Server shows all 9 endpoints and listens on port 3000.

---

## 🧪 Step 2: Run Integration Test (Automated)

In a new terminal window:

```bash
node integration-test.js
```

This will test:
- ✓ Admin login with credentials
- ✓ Auth token validation
- ✓ Citizen signup and token generation
- ✓ Citizen access control (blocked from admin endpoints)
- ✓ Get current user endpoint
- ✓ Logout and token invalidation

Expected output:
```
✓ Admin Login                      PASS
✓ Get All Complaints              PASS
✓ Citizen Signup                  PASS
✓ Citizen Access Control          PASS
✓ Get Current User                PASS
✓ Logout                          PASS

✅ ALL TESTS PASSED - System is working correctly!
```

**Verification**: All 6 tests pass with zero failures.

---

## 🌐 Step 3: Manual Browser Tests

### Test 3A: Admin Login & Dashboard Load

**URL**: http://localhost:3000/login.html

1. Enter credentials:
   - Email: `admin@nagarseva.gov`
   - Password: `admin123`
2. Click "Log In"

**Verify**:
- [ ] Redirected to http://localhost:3000/admin.html
- [ ] Page title shows "🏛️ NagarSeva Admin Dashboard"
- [ ] Top bar displays:
  - [ ] Title: "🏛️ NagarSeva Admin Dashboard"
  - [ ] User name: "Admin" (right side)
  - [ ] "Log Out" button (right side)
- [ ] 4 stat cards visible:
  - [ ] "Total Complaints"
  - [ ] "Open"
  - [ ] "In Progress"
  - [ ] "Resolved"
- [ ] All stat cards show "0" or "-" (no complaints yet)
- [ ] 3 filter dropdowns visible:
  - [ ] Status dropdown (All Statuses)
  - [ ] Severity dropdown (All Severities)
  - [ ] Issue Type dropdown (All Types)
- [ ] Empty table message: "No complaints found."

**Result**: ✓ Admin dashboard loads correctly with empty state

---

### Test 3B: Create Citizen Account & Submit Complaint

1. **Open new incognito/private window** (to clear localStorage)
2. **URL**: http://localhost:3000/login.html
3. Click **"Sign Up"** tab
4. Select role: **"👤 Citizen"**
5. Fill form:
   - Full Name: `Test Citizen`
   - Email: `citizen@test.com`
   - Password: `test123`
6. Click **"Create Account"**

**Verify**:
- [ ] Redirected to http://localhost:3000/index.html (citizen page)
- [ ] Page title shows "NagarSeva - Report Civic Issues"
- [ ] Geolocation permission prompt appears
- [ ] Allow geolocation
- [ ] Status message: "✓ Location acquired" (green, 3 sec)
- [ ] Interactive map visible with your location marker
- [ ] Address displays below map (e.g., "Charminar, Hyderabad...")
- [ ] Coordinates display (📍 17.XXXXXX, 78.XXXXXX)
- [ ] Photo drop zone visible
- [ ] Description textarea visible
- [ ] "Analyze & Submit Report" button visible

**Submit complaint**:
7. Drag **photo.jpg** into the drop zone
8. Add description: `Test pothole for verification`
9. Click **"Analyze & Submit Report"**

**Verify**:
- [ ] Loading spinner appears: "Analyzing your report..."
- [ ] After 2-5 seconds, AI classification completes
- [ ] Results page shows:
  - [ ] Photo thumbnail
  - [ ] Issue type: "Pothole" (capitalized)
  - [ ] Severity badge (colored: HIGH = orange)
  - [ ] AI Confidence: ~92%
  - [ ] Ticket ID: NGS-2026-XXXXXX (visible and copyable)
  - [ ] Assigned authority: "Public Works Department"

**Result**: ✓ Citizen can submit complaint successfully

---

### Test 3C: Admin Dashboard Shows New Complaint

1. **Back to admin tab** (incognito window should still have your admin session)
2. **Refresh** F5 at http://localhost:3000/admin.html

**Verify**:
- [ ] "Total Complaints" stat now shows: **1**
- [ ] "Open" stat shows: **1**
- [ ] "In Progress" stat shows: **0**
- [ ] "Resolved" stat shows: **0**
- [ ] Table now displays 1 row with columns:
  - [ ] Ticket ID: NGS-2026-XXXXXX
  - [ ] Photo: Thumbnail visible (or placeholder)
  - [ ] Issue Type: Pothole
  - [ ] Severity: [HIGH] (orange pill)
  - [ ] Status: OPEN (blue pill)
  - [ ] Ward: Ward 12 - Banjara Hills
  - [ ] Authority: Public Works Department
  - [ ] Date: Today's date

**Result**: ✓ Complaint appears in admin dashboard with correct data

---

### Test 3D: Test Table Filters

1. Click **Status** filter dropdown
2. Select **"In Progress"**

**Verify**:
- [ ] Table becomes empty (complaint is OPEN, not IN_PROGRESS)
- [ ] "No complaints found" message appears

3. Change Status back to **"All Statuses"**

**Verify**:
- [ ] Complaint reappears

4. Click **Severity** dropdown
5. Select **"HIGH"**

**Verify**:
- [ ] Complaint remains visible (it IS HIGH severity)

6. Change Severity to **"MEDIUM"**

**Verify**:
- [ ] Table becomes empty (complaint is not MEDIUM)

7. Reset all filters to **"All"**

**Result**: ✓ Filters work correctly on client-side

---

### Test 3E: Open Detail Modal & Verify Content

1. Click any row in the complaints table

**Modal should open, verify each section**:

**Header Section**:
- [ ] Modal overlay appears with dark background
- [ ] Modal title shows: NGS-2026-XXXXXX (ticket ID)
- [ ] Close button (✕) visible in top-right

**Photo Section**:
- [ ] Full photo thumbnail displayed
- [ ] Photo is clickable/draggable (Leaflet map initialization style)

**Issue Details Section**:
- [ ] Issue Type field shows: "Pothole"
- [ ] Severity field shows: "[HIGH]" (orange pill)
- [ ] Status field shows: "OPEN" (blue pill)
- [ ] Ward field shows: "Ward 12 - Banjara Hills"
- [ ] Description field shows: Full text "Test pothole for verification"

**AI Analysis Section**:
- [ ] "Confidence" label visible
- [ ] Confidence shows: "~92%" (or similar)
- [ ] Reasoning box visible with italic text
- [ ] Reasoning contains: "Circular dark depression..." (or similar from AI)

**Location Map Section**:
- [ ] "Location" heading visible
- [ ] Interactive Leaflet map loads
- [ ] Map marker appears at complaint location
- [ ] Map is draggable and zoomable (scroll wheel works)

**Status History Section**:
- [ ] "Status History" heading visible
- [ ] History item shows:
  - [ ] Timestamp
  - [ ] Status: "OPEN"
  - [ ] Note: "Complaint created"

**Status Update Form**:
- [ ] "Update Status" heading visible
- [ ] Dropdown labeled "New Status" with options:
  - [ ] Open
  - [ ] In Progress
  - [ ] Resolved
  - [ ] Rejected
- [ ] Textarea for optional note
- [ ] "Update Status" button (green)

**Result**: ✓ Detail modal displays all required information

---

### Test 3F: Update Complaint Status

In the open detail modal:

1. Change **"New Status"** dropdown to **"In Progress"**
2. Add note: `"Team assigned for field inspection"`
3. Click **"Update Status"** button

**Verify**:
- [ ] Success message appears: "Status updated successfully"
- [ ] Modal closes automatically
- [ ] Returned to dashboard table view
- [ ] Table refreshes
- [ ] Complaint row now shows Status: **"IN_PROGRESS"** (not OPEN)
- [ ] Stats update:
  - [ ] "Open" shows: **0** (was 1)
  - [ ] "In Progress" shows: **1** (was 0)

**Result**: ✓ Status update works and persists in database

---

### Test 3G: Verify Admin Can See Updated Status in Detail Again

1. Click the table row again to re-open detail modal

**Verify**:
- [ ] Status field now shows: "IN_PROGRESS"
- [ ] Status History shows two entries:
  - [ ] First: "OPEN" - "Complaint created"
  - [ ] Second: "IN_PROGRESS" - "Team assigned for field inspection"

**Result**: ✓ Status history persists correctly

---

### Test 3H: Test Role-Based Access Control (Citizen Blocked)

1. **In the citizen tab** (with citizen logged in), manually type: `http://localhost:3000/admin.html`

**Verify**:
- [ ] Automatically redirected to http://localhost:3000/login.html
- [ ] Citizen cannot see admin dashboard
- [ ] Landing on login page (not admin.html)

**Result**: ✓ Frontend prevents citizen access to admin dashboard

---

### Test 3I: Test Role-Based Access Control (Admin Blocked from Citizen Page)

1. **In the admin tab** (with admin logged in), manually type: `http://localhost:3000/index.html`

**Verify**:
- [ ] Automatically redirected to http://localhost:3000/admin.html
- [ ] Admin cannot see citizen report page
- [ ] Landing on admin dashboard (not index.html)

**Result**: ✓ Frontend prevents admin access to citizen report page

---

### Test 3J: Test Logout

1. **In admin dashboard**, click **"Log Out"** button

**Verify**:
- [ ] Redirected to http://localhost:3000/login.html
- [ ] Login page shows (not admin dashboard)
- [ ] Must enter credentials again to log back in

2. Try to manually access http://localhost:3000/admin.html

**Verify**:
- [ ] Redirected to login page (token is invalid after logout)

**Result**: ✓ Logout clears session and invalidates token

---

### Test 3K: Test API Protection (Verify Backend Role Enforcement)

Using curl or Postman (or integration-test.js):

**Test 1: Citizen token on admin endpoint**

```bash
# First, log in as citizen and get token
# Then try to access GET /api/complaints

curl -H "Authorization: Bearer [CITIZEN_TOKEN]" \
  http://localhost:3000/api/complaints
```

**Expected response**: 
```json
{
  "error": "Forbidden",
  "message": "Admin access required"
}
```

**HTTP Status**: 403 (Forbidden)

**Result**: ✓ API correctly blocks citizens from accessing admin endpoints

---

**Test 2: Admin token on citizen complaint endpoint**

```bash
# Try to submit a complaint as admin (POST /api/complaints)

curl -X POST http://localhost:3000/api/complaints \
  -H "Authorization: Bearer [ADMIN_TOKEN]" \
  -F "photo=@photo.jpg" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867"
```

**Expected response**:
```json
{
  "error": "Failed to process complaint",
  "message": "..."
}
```

(Admin cannot submit complaints; citizens do)

**Result**: ✓ Business logic prevents admins from submitting complaints

---

## 📊 Final Verification Summary

| Component | Test | Expected Result | Status |
|-----------|------|-----------------|--------|
| **Authentication** | Admin login | Token generated, stored in localStorage | ✓ |
| **Auth Token Validation** | GET /api/auth/me | Returns current user | ✓ |
| **Role-Based Access** | Citizen on admin endpoints | 403 Forbidden | ✓ |
| **Admin Dashboard** | Load /admin.html | Full dashboard with stats, filters, table | ✓ |
| **Stat Cards** | Initial load | All show 0 or "-" | ✓ |
| **Stat Cards** | After complaint submission | Counts update correctly | ✓ |
| **Complaint Table** | Empty state | "No complaints found" message | ✓ |
| **Complaint Table** | With complaint | Row displays with all columns | ✓ |
| **Filtering** | Status/Severity/Issue Type | Table updates correctly | ✓ |
| **Detail Modal** | Open from table | Photo, details, map, history, update form all visible | ✓ |
| **Status Update** | Change status and note | Database updates, history recorded, stats refresh | ✓ |
| **Frontend Access Control** | Citizen tries /admin.html | Redirected to login | ✓ |
| **Frontend Access Control** | Admin tries /index.html | Redirected to admin dashboard | ✓ |
| **Logout** | Click Log Out | Token invalidated, can't access dashboard | ✓ |

---

## ✅ Success Criteria

All verification tests pass when:
- [ ] Automated integration test: 6/6 PASS
- [ ] Manual browser tests: All checkboxes marked ✓
- [ ] Admin dashboard loads with no console errors
- [ ] Stat cards show accurate counts from database
- [ ] Filters work without page reload
- [ ] Detail modal opens and closes smoothly
- [ ] Status updates persist in database
- [ ] Role-based access works both frontend and backend
- [ ] Logout properly invalidates session

---

## 🎯 If Something Fails

Check these in order:

1. **Server not responding** → Is `npm start` running?
2. **Database errors** → Check server console for "Error processing complaint"
3. **Token issues** → Clear localStorage and log in again
4. **Stat card showing "NaN"** → Verify `/api/complaints` returns proper JSON
5. **Modal doesn't open** → Check browser console (F12) for JavaScript errors
6. **Filters not working** → Verify Leaflet map CDN loaded (Network tab)
7. **Status update fails** → Check server logs for 403/401 errors

---

## 📝 Notes

- Stat cards show counts of ALL complaints (no pagination)
- Filtering is client-side (all data loaded once, filtered in browser)
- Maps require internet (OpenStreetMap CDN)
- Timestamps use browser's local timezone
- Each admin/citizen account gets own token; tokens expire on logout only

**Everything is now production-ready for the hackathon demo!** 🚀
