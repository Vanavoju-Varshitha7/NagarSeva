# 🎯 Admin Dashboard - Quick Test (5 Minutes)

## Setup
```bash
npm start
```

## Test Flow

### 1. Admin Login (Existing Account)
- **URL**: http://localhost:3000/login.html
- **Email**: `admin@nagarseva.gov`
- **Password**: `admin123`
- **Expected**: Redirected to admin dashboard

### 2. Admin Dashboard
- **URL**: http://localhost:3000/admin.html
- **Check**:
  - ✓ "NagarSeva Admin Dashboard" title
  - ✓ Your name displays in top-right
  - ✓ 4 stat cards (Total, Open, In Progress, Resolved)
  - ✓ Filter dropdowns (Status, Severity, Issue Type)
  - ✓ Complaints table (may be empty if no complaints yet)

### 3. Citizen Signup (New Account)
- **Open new incognito tab or clear localStorage**
- **URL**: http://localhost:3000/login.html
- **Click**: "Sign Up" tab
- **Role**: Select "👤 Citizen"
- **Fill**:
  - Name: `Test Citizen`
  - Email: `citizen@example.com`
  - Password: `pass123`
- **Expected**: Redirected to report upload page

### 4. Citizen Submit Complaint
- **URL**: http://localhost:3000/index.html
- **Steps**:
  1. Allow geolocation when prompted
  2. Drag photo.jpg into drop zone
  3. Add description: `Test pothole`
  4. Click "Analyze & Submit Report"
- **Expected**:
  - Loading spinner
  - AI classifies photo
  - Results page with ticket ID

### 5. Admin Dashboard - See Complaint
- **Back to admin tab**
- **Refresh**: F5
- **Check**:
  - ✓ "Total Complaints" shows 1
  - ✓ Table shows the complaint
  - ✓ Ticket ID visible
  - ✓ Issue type: "pothole"
  - ✓ Status: "OPEN"

### 6. Click Complaint to Expand
- **Click table row**
- **Modal opens showing**:
  - ✓ Full photo
  - ✓ Issue details
  - ✓ AI reasoning
  - ✓ Location map
  - ✓ Status update form
- **Update Status**:
  1. Change to "In Progress"
  2. Add note: `"Team assigned"`
  3. Click "Update Status"
- **Expected**: Success message, modal closes, table updates

### 7. Test Role Blocking
- **As admin**: Try to access http://localhost:3000/index.html
  - Expected: Redirected to admin.html
- **As citizen**: Try to access http://localhost:3000/admin.html
  - Expected: Redirected to login.html

### 8. Logout
- Click "Log Out" button
- Expected: Redirected to login.html

---

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nagarseva.gov | admin123 |
| Citizen | citizen@example.com | pass123 |

---

## ✅ Success = All Redirects Work Correctly

- Admin logs in → sees dashboard
- Citizen signs up → sees report page
- Admin tries citizen page → redirected to dashboard
- Citizen tries admin page → redirected to login
- Dashboard shows live complaint data
- Status updates persist

🎉 **Everything working = Dashboard complete!**
