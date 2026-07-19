# Sample Data Specifications

This document details exactly what sample data is created when the database is first initialized.

## Sample Complaints Dataset

All complaints have:
- Unique ticket IDs (NGS-2026-100001 through 100013)
- Real Hyderabad GPS coordinates
- Realistic AI analysis with confidence scores
- Status history entries
- Assigned authorities based on issue type
- Dates spread over 2-3 weeks for realistic analytics trends

### Complete Complaint List

#### Banjara Hills Ward (Ward 1) - 5 Complaints

**Complaint 1: Pothole**
- Ticket ID: NGS-2026-100001
- Description: "Large pothole on road near Banjara Hills market, car tire damaged"
- Issue Type: pothole
- Severity: **CRITICAL**
- Status: OPEN
- Confidence: 0.95
- Reasoning: "Clear visible pothole in road surface, multiple tire damage reports"
- Location: 17.4025, 78.4665 (Banjara Hills market area)
- Created: 1 day ago
- Authority: Public Works Department

**Complaint 2: Streetlight**
- Ticket ID: NGS-2026-100002
- Description: "Streetlight near Hill Fort Road is not functioning for 2 weeks"
- Issue Type: streetlight
- Severity: **HIGH**
- Status: OPEN
- Confidence: 0.88
- Reasoning: "Multiple reports of darkness at night, safety hazard confirmed"
- Location: 17.4089, 78.4712
- Created: 5 days ago
- Authority: Electricity Distribution Company

**Complaint 3: Illegal Dumping**
- Ticket ID: NGS-2026-100003
- Description: "Garbage dumped near community park behind Banjara public school"
- Issue Type: illegal_dumping
- Severity: **HIGH**
- Status: IN_PROGRESS
- Confidence: 0.92
- Reasoning: "Unsegregated waste dumped, health hazard identified"
- Location: 17.4012, 78.4758
- Created: 3 days ago
- Authority: Sanitation Department

**Complaint 4: Drainage**
- Ticket ID: NGS-2026-100004
- Description: "Water stagnation near Banjara Hills junction after rain"
- Issue Type: drainage
- Severity: MEDIUM
- Status: RESOLVED
- Confidence: 0.85
- Reasoning: "Blocked drainage pipe identified and cleared"
- Location: 17.4067, 78.4802
- Created: 14 days ago
- Authority: Drainage & Municipal Corporation

**Complaint 5: Encroachment**
- Ticket ID: NGS-2026-100005
- Description: "Unauthorized structure built on public road near Market Street"
- Issue Type: encroachment
- Severity: **CRITICAL**
- Status: OPEN
- Confidence: 0.93
- Reasoning: "Illegal construction blocking public thoroughfare, immediate action needed"
- Location: 17.4041, 78.4685
- Created: 2 days ago
- Authority: Public Works Department

---

#### Madhapur Ward (Ward 2) - 5 Complaints

**Complaint 6: Pothole**
- Ticket ID: NGS-2026-100006
- Description: "Multiple potholes on Madhapur main road near Tech Park"
- Issue Type: pothole
- Severity: **HIGH**
- Status: IN_PROGRESS
- Confidence: 0.90
- Reasoning: "Heavy traffic area, potholes causing congestion and accidents"
- Location: 17.3825, 78.4785
- Created: 4 days ago
- Authority: Public Works Department

**Complaint 7: Streetlight**
- Ticket ID: NGS-2026-100007
- Description: "Three consecutive streetlights down on Madhapur Road"
- Issue Type: streetlight
- Severity: MEDIUM
- Status: SUBMITTED
- Confidence: 0.89
- Reasoning: "Dark stretch reported as safety risk, intermittent failures"
- Location: 17.3847, 78.4812
- Created: 8 days ago
- Authority: Electricity Distribution Company

**Complaint 8: Illegal Dumping**
- Ticket ID: NGS-2026-100008
- Description: "Overflowing garbage bins at Madhapur bus stop"
- Issue Type: illegal_dumping
- Severity: MEDIUM
- Status: IN_PROGRESS
- Confidence: 0.87
- Reasoning: "Sanitation collection missed, overflow causing health hazard"
- Location: 17.3796, 78.4768
- Created: 6 days ago
- Authority: Sanitation Department

**Complaint 9: Drainage**
- Ticket ID: NGS-2026-100009
- Description: "Severe waterlogging on Madhapur Lane after heavy rainfall"
- Issue Type: drainage
- Severity: **CRITICAL**
- Status: OPEN
- Confidence: 0.94
- Reasoning: "Drainage system failure, houses affected, immediate intervention required"
- Location: 17.3814, 78.4743
- Created: 2 days ago
- Authority: Drainage & Municipal Corporation

**Complaint 10: Encroachment**
- Ticket ID: NGS-2026-100010
- Description: "Construction debris dumped near Madhapur residential area"
- Issue Type: encroachment
- Severity: LOW
- Status: RESOLVED
- Confidence: 0.86
- Reasoning: "Illegal construction waste cleared by corporation"
- Location: 17.3856, 78.4823
- Created: 21 days ago
- Authority: Public Works Department

---

#### Kukatpally Ward (Ward 3) - 4 Complaints

**Complaint 11: Pothole**
- Ticket ID: NGS-2026-100011
- Description: "Dangerous pothole causing vehicle breakdowns on Kukatpally main road"
- Issue Type: pothole
- Severity: **CRITICAL**
- Status: IN_PROGRESS
- Confidence: 0.96
- Reasoning: "Multiple vehicle damage complaints, repaving work started"
- Location: 17.4325, 78.4612
- Created: 7 days ago
- Authority: Public Works Department

**Complaint 12: Unsafe Area**
- Ticket ID: NGS-2026-100012
- Description: "Streetlight malfunction at Kukatpally junction causing safety issues"
- Issue Type: unsafe_area
- Severity: MEDIUM
- Status: SUBMITTED
- Confidence: 0.84
- Reasoning: "Intermittent lighting, reported as accident risk"
- Location: 17.4358, 78.4634
- Created: 10 days ago
- Authority: Traffic Police Department

**Complaint 13: Encroachment**
- Ticket ID: NGS-2026-100013
- Description: "Illegal shops set up on public pathway in Kukatpally market"
- Issue Type: encroachment
- Severity: **HIGH**
- Status: OPEN
- Confidence: 0.89
- Reasoning: "Obstruction of public movement, commercial encroachment blocking access"
- Location: 17.4287, 78.4598
- Created: 9 days ago
- Authority: Public Works Department

**Complaint 14: Drainage**
- Ticket ID: NGS-2026-100014
- Description: "Drainage system blockage causing water accumulation on Kukatpally Street"
- Issue Type: drainage
- Severity: LOW
- Status: SUBMITTED
- Confidence: 0.81
- Reasoning: "Minor blockage reported, routine maintenance scheduled"
- Location: 17.4341, 78.4567
- Created: 11 days ago
- Authority: Drainage & Municipal Corporation

---

## Sample Users

### Admin User (Created by seedAdminUser())
```
User ID: 1
Name: Nagarseva Admin
Email: admin@example.com
Password: admin123
Role: admin
Ward ID: NULL
Created: On database initialization
```

**Access:** Admin dashboard, analytics, all complaint/emergency management

### Test Citizen (Created by seedSampleCitizen())
```
User ID: 2 (typically)
Name: Test Citizen
Email: citizen@example.com
Password: citizen123
Role: citizen
Ward ID: NULL
Created: On database initialization
```

**Access:** Can view/create own reports, view own emergencies

---

## Sample Emergencies

All emergencies link to the sample citizen user (citizen@example.com) via user_id

### Emergency 1: Fire
- Ticket ID: EMG-2026-050001
- Emergency Type: fire
- Description: "Fire outbreak reported at commercial complex in Banjara Hills"
- Status: URGENT
- Location: 17.4041, 78.4685 (Banjara Hills)
- Timestamp: 6 hours ago
- User: Test Citizen (citizen@example.com)
- Created: Automatically on database init

### Emergency 2: Flood
- Ticket ID: EMG-2026-050002
- Emergency Type: flood
- Description: "Severe flooding in low-lying area near Madhapur after heavy rainfall"
- Status: URGENT
- Location: 17.3814, 78.4743 (Madhapur)
- Timestamp: 12 hours ago
- User: Test Citizen (citizen@example.com)
- Created: Automatically on database init

### Emergency 3: Ambulance
- Ticket ID: EMG-2026-050003
- Emergency Type: ambulance
- Description: "Medical emergency response required at Kukatpally residential area"
- Status: URGENT
- Location: 17.4325, 78.4612 (Kukatpally)
- Timestamp: 3 hours ago
- User: Test Citizen (citizen@example.com)
- Created: Automatically on database init

---

## Analytics Data Generated

The sample data is specifically designed to create realistic analytics:

### Severity Distribution (for charts)
- CRITICAL: 4 complaints (28.6%)
- HIGH: 4 complaints (28.6%)
- MEDIUM: 4 complaints (28.6%)
- LOW: 2 complaints (14.3%)

### Status Distribution
- OPEN: 5 complaints (35.7%)
- IN_PROGRESS: 4 complaints (28.6%)
- SUBMITTED: 2 complaints (14.3%)
- RESOLVED: 2 complaints (14.3%)

### Issue Type Distribution
- Pothole: 4
- Streetlight: 2
- Illegal_dumping: 2
- Drainage: 3
- Encroachment: 3
- Unsafe_area: 1

### Ward Distribution
- Banjara Hills: 5 complaints
- Madhapur: 5 complaints
- Kukatpally: 4 complaints

### Authority Workload
- Public Works: 6 (potholes, encroachments)
- Electricity: 2 (streetlights)
- Sanitation: 2 (illegal dumping)
- Drainage: 3 (waterlogging, blockages)
- Traffic: 1 (unsafe area)

### Timeline (for trend charts)
- 21 days ago: 1 complaint
- 14 days ago: 1 complaint
- 10 days ago: 1 complaint
- 9 days ago: 1 complaint
- 8 days ago: 1 complaint
- 7 days ago: 1 complaint
- 6 days ago: 1 complaint + 1 emergency
- 5 days ago: 1 complaint
- 4 days ago: 1 complaint
- 3 days ago: 1 complaint + 1 emergency
- 2 days ago: 2 complaints
- 1 day ago: 1 complaint
- 3 hours ago: 1 emergency

This creates a believable trend showing increasing activity over time.

---

## Wards Configuration

### Ward 1: Banjara Hills
- Zone: North Zone
- Authorities:
  - Public Works Department
  - Electricity Distribution Company
  - Sanitation Department
  - Traffic Police Department
  - Drainage & Municipal Corporation

### Ward 2: Madhapur
- Zone: South Zone
- Authorities: (same 5 as above)

### Ward 3: Kukatpally
- Zone: East Zone
- Authorities: (same 5 as above)

---

## Database Size

Expected database file size after seeding:
- ≈ 80-120 KB (includes schema, sample data, indexes)
- Grows as real data is added

---

## What's NOT included in sample data

❌ Evidence photos (not needed for demo - AI fields are what matter)
❌ Safety risk assessments (can be added manually)
❌ Citizen ward assignments (demo citizen not assigned to specific ward)
❌ Multiple emergency contacts (just basic fields)
❌ Status history beyond initial creation (but structure supports it)

---

## Notes

- All data is realistic for Hyderabad city
- Coordinates are approximate but real ward areas
- Descriptions are realistic civic issue descriptions
- AI reasoning is plausible technical analysis
- Dates and times are realistic patterns (peaks and spread)
- No offensive or problematic content
- Safe to show in demos/presentations
