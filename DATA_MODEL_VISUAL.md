# NagarSeva Data Model Visual Guide

## Entity Relationship Diagram (ERD)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│                          WARDS (3 Pre-Seeded)                          │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │ wards                                                          │    │
│  ├────────────────────────────────────────────────────────────────┤    │
│  │ id (INT, PK)                    [1]                            │    │
│  │ name (TEXT, UNIQUE)             [Ward 12 - Banjara Hills]     │    │
│  │ zone (TEXT)                     [North Zone]                   │    │
│  │ created_at (DATETIME)           [auto]                        │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                    │                                    │
│         1 ├─────────── M           │                                    │
│           │            (has many)   │                                    │
│           │                        ▼                                    │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │ authorities (5 departments × 3 wards = 15 total)              │    │
│  ├────────────────────────────────────────────────────────────────┤    │
│  │ id (INT, PK)              [1..15]                             │    │
│  │ name (TEXT)               [Public Works Department]           │    │
│  │ department (TEXT)         [Public Works]                      │    │
│  │ ward_id (INT, FK → wards) [1, 2, or 3]                        │    │
│  │ sla_hours (TEXT/JSON)     {"CRITICAL":4,"HIGH":24,...}       │    │
│  │ created_at (DATETIME)     [auto]                              │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                    │                                    │
│         1 ├─────────── M           │                                    │
│           │            (has many)   │                                    │
│           │                        ▼                                    │
│  ┌────────────────────────────────────────────────────────────────┐    │
│  │ complaints (citizens report issues)                            │    │
│  ├────────────────────────────────────────────────────────────────┤    │
│  │ id (INT, PK)                    [1, 2, 3, ...]               │    │
│  │ ticket_id (TEXT, UNIQUE)        [TICKET-2024-001]            │    │
│  │ issue_type (TEXT)               [pothole]                     │    │
│  │ description (TEXT)              [Large pothole...]            │    │
│  │ severity (TEXT)                 [HIGH]                        │    │
│  │ status (TEXT)                   [OPEN, IN_PROGRESS, ...]      │    │
│  │ latitude (REAL)                 [17.3850]                     │    │
│  │ longitude (REAL)                [78.4867]                     │    │
│  │ ward_id (INT, FK → wards)       [1]                           │    │
│  │ authority_id (INT, FK → auth)   [1]                           │    │
│  │ confidence (REAL)               [0.92]                        │    │
│  │ reasoning (TEXT)                [AI explanation]              │    │
│  │ safety_risk (TEXT)              [Vehicle damage risk]         │    │
│  │ created_at (DATETIME)           [auto]                        │    │
│  │ updated_at (DATETIME)           [auto]                        │    │
│  └────────────────────────────────────────────────────────────────┘    │
│         │                                         │                     │
│         │              1                          │                     │
│         ├───────────────────────────── M          │                     │
│         │                                         │                     │
│         │              (has many)                 │ 1                    │
│         │                                         ├──────────── M        │
│         │                                         │  (assigned to)       │
│  ┌──────┴──────────────────────────────────────────┴─────────────┐     │
│  │                                                                │     │
│  │  ┌───────────────────────────────────┐                       │     │
│  │  │ evidence                          │                       │     │
│  │  ├───────────────────────────────────┤                       │     │
│  │  │ id (INT, PK)                      │                       │     │
│  │  │ complaint_id (INT, FK, CASCADE)   │                       │     │
│  │  │ file_path (TEXT)                  │                       │     │
│  │  │ ai_analysis_json (TEXT)           │                       │     │
│  │  │ created_at (DATETIME)             │                       │     │
│  │  └───────────────────────────────────┘                       │     │
│  │  1 ├──────────── M                                           │     │
│  │                                                               │     │
│  │  ┌───────────────────────────────────┐                       │     │
│  │  │ status_history                    │                       │     │
│  │  ├───────────────────────────────────┤                       │     │
│  │  │ id (INT, PK)                      │                       │     │
│  │  │ complaint_id (INT, FK, CASCADE)   │                       │     │
│  │  │ status (TEXT)                     │                       │     │
│  │  │ note (TEXT)                       │                       │     │
│  │  │ created_at (DATETIME)             │                       │     │
│  │  └───────────────────────────────────┘                       │     │
│  │  1 ├──────────── M                                           │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Example

```
CITIZEN FILES COMPLAINT
  │
  ├─ Photo of pothole
  ├─ Location: 17.3850, 78.4867
  ├─ Description: "Large hole, causing accidents"
  └─ Ward: Banjara Hills
      │
      ▼
  AI PERCEPTION AGENT (step1-perception-agent.js)
      │
      ├─ Issue Type: "pothole" ✓
      ├─ Confidence: 0.92 (92%)
      ├─ Severity: "HIGH" (based on size)
      ├─ Reasoning: "Detected circular dark pattern matching pothole profile"
      └─ Safety Risk: "Vehicle undercarriage damage, pedestrian fall risk"
      │
      ▼
  DATABASE LAYER (db.js)
      │
      ├─ Look up authority:
      │  getAuthorityForIssueType("pothole", ward_id=1)
      │  → Returns: Public Works Department
      │
      ├─ Create complaint record
      │  insertComplaint({
      │    ticket_id: "TICKET-2024-001",
      │    issue_type: "pothole",
      │    severity: "HIGH",
      │    ward_id: 1,
      │    authority_id: 1,  ← Public Works
      │    confidence: 0.92,
      │    reasoning: "...",
      │    safety_risk: "...",
      │    ...
      │  })
      │
      ├─ Attach evidence
      │  insertEvidence({
      │    complaint_id: 1,
      │    file_path: "/uploads/photo.jpg",
      │    ai_analysis_json: { object: "pothole", score: 0.92, ... }
      │  })
      │
      ├─ Record initial status
      │  status_history: OPEN → [timestamp] → "Complaint created"
      │
      ▼
  COMPLAINT REGISTERED
      │
      ├─ Ticket ID: TICKET-2024-001 ✓
      ├─ Status: OPEN
      ├─ Assigned To: Public Works Department
      ├─ SLA: HIGH = 24 hours
      └─ Created: 2024-01-15 14:30:22
      │
      ▼
  AUTHORITY RECEIVES & ACTS
      │
      ├─ updateComplaintStatus(1, "IN_PROGRESS", "Team assigned")
      │  status_history: OPEN → IN_PROGRESS → [timestamp] → "Team assigned"
      │
      ├─ Work is done...
      │
      ├─ updateComplaintStatus(1, "RESOLVED", "Pothole filled")
      │  status_history: IN_PROGRESS → RESOLVED → [timestamp] → "Pothole filled"
      │
      ▼
  DASHBOARD ANALYTICS
      │
      ├─ Query: getAllComplaints({status: "RESOLVED"})
      │  Shows: 1 resolved complaint
      │
      ├─ SLA Compliance: 
      │  Time to resolve: 18 hours
      │  SLA requirement: 24 hours
      │  Status: ✓ COMPLIANT
      │
      ├─ Heat Map:
      │  Ward: Banjara Hills
      │  Issue Type: pothole (1 reported, 1 resolved)
      │  Current Status: 0 OPEN potholes in this ward
      │
      └─ Citizen Notified: "Your complaint TICKET-2024-001 is resolved! ✓"
```

## Department to Issue Type Mapping

```
PUBLIC WORKS DEPARTMENT
├─ issue_type: "pothole"           → authority_id: 1 (Ward 1), 6 (Ward 2), 11 (Ward 3)
└─ issue_type: "encroachment"      → same authorities

ELECTRICITY DISTRIBUTION
├─ issue_type: "streetlight"       → authority_id: 4 (Ward 1), 9 (Ward 2), 14 (Ward 3)
└─ issue_type: "power_hazard"      → same authorities

SANITATION DEPARTMENT
├─ issue_type: "garbage"           → authority_id: 7 (Ward 1), 12 (Ward 2), 17 (Ward 3)
└─ issue_type: "illegal_dumping"   → same authorities

TRAFFIC POLICE DEPARTMENT
├─ issue_type: "unsafe_area"       → authority_id: 10 (Ward 1), 15 (Ward 2), 20 (Ward 3)
└─ issue_type: "traffic_hazard"    → same authorities

DRAINAGE & MUNICIPAL CORPORATION
├─ issue_type: "drainage"          → authority_id: 13 (Ward 1), 18 (Ward 2), 23 (Ward 3)
└─ issue_type: "waterlogging"      → same authorities
```

## Severity & SLA Matrix

```
SEVERITY LEVEL    SLA HOURS    DESCRIPTION
──────────────────────────────────────────────
CRITICAL          4 hours      Immediate danger (traffic accident, structural collapse)
HIGH              24 hours     Significant hazard (large pothole, broken streetlight)
MEDIUM            72 hours     Inconvenience (minor damage, minor flooding)
LOW               168 hours    Cosmetic (graffiti, loose sign)
```

## Query Examples (What the Database Enables)

```sql
-- Get all open complaints in Ward 1 (Banjara Hills)
SELECT * FROM complaints 
WHERE ward_id = 1 AND status = 'OPEN'

-- Find potholes that are overdue (HIGH = 24hrs)
SELECT c.*, a.sla_hours FROM complaints c
JOIN authorities a ON c.authority_id = a.id
WHERE c.issue_type = 'pothole' 
  AND status != 'RESOLVED'
  AND (strftime('%s', 'now') - strftime('%s', c.created_at)) / 3600 > 24

-- Authority performance: How many did each authority resolve?
SELECT a.name, COUNT(c.id) as resolved_count
FROM complaints c
JOIN authorities a ON c.authority_id = a.id
WHERE c.status = 'RESOLVED'
GROUP BY a.id
ORDER BY resolved_count DESC

-- Heat map: Geographic distribution of complaints
SELECT latitude, longitude, issue_type, severity
FROM complaints
WHERE status != 'CLOSED'
ORDER BY created_at DESC

-- Citizen satisfaction: What percentage are still open?
SELECT 
  COUNT(CASE WHEN status = 'OPEN' THEN 1 END) * 100.0 / COUNT(*) as pct_open,
  COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) * 100.0 / COUNT(*) as pct_in_progress,
  COUNT(CASE WHEN status = 'RESOLVED' THEN 1 END) * 100.0 / COUNT(*) as pct_resolved
FROM complaints
```

## Pre-Seeded Authority Reference

```
┌─ WARD 1: Banjara Hills (North Zone)
│  ├─ ID 1:  Public Works Department
│  ├─ ID 4:  Electricity Distribution Company
│  ├─ ID 7:  Sanitation Department
│  ├─ ID 10: Traffic Police Department
│  └─ ID 13: Drainage & Municipal Corporation
│
├─ WARD 2: Madhapur (South Zone)
│  ├─ ID 2:  Public Works Department
│  ├─ ID 5:  Electricity Distribution Company
│  ├─ ID 8:  Sanitation Department
│  ├─ ID 11: Traffic Police Department
│  └─ ID 14: Drainage & Municipal Corporation
│
└─ WARD 3: Kukatpally (East Zone)
   ├─ ID 3:  Public Works Department
   ├─ ID 6:  Electricity Distribution Company
   ├─ ID 9:  Sanitation Department
   ├─ ID 12: Traffic Police Department
   └─ ID 15: Drainage & Municipal Corporation
```

## Status Lifecycle

```
OPEN
  │
  │ (Authority receives notification and starts work)
  ▼
IN_PROGRESS
  │
  │ ├─ (Work found no issue)     └─ (Work in progress)
  │ ▼                               │
  │ CLOSED ──────────────────────────┘
  │                                 ▼
  │                            RESOLVED
  │                                 │
  │                    (Citizen confirms resolution)
  │                                 │
  └─────────────────────────────────┘
               (Re-opened if not resolved)

Each state change is recorded in status_history with:
- Timestamp
- Who changed it (will be authority user ID when auth is added)
- Note explaining why (e.g., "False alarm, not actually a pothole")
```

## Key Metrics Dashboard Would Calculate

```
REAL-TIME KPIs (Query the Database)
├─ Total Complaints: 42
├─ Open Complaints: 8
├─ In Progress: 12
├─ Resolved (24h): 22
│
├─ BY SEVERITY
│  ├─ CRITICAL: 2 open, SLA: 4h
│  ├─ HIGH: 4 open, SLA: 24h
│  ├─ MEDIUM: 2 open, SLA: 72h
│  └─ LOW: 0 open, SLA: 168h
│
├─ BY WARD
│  ├─ Banjara Hills: 18 total, 3 open
│  ├─ Madhapur: 15 total, 3 open
│  └─ Kukatpally: 9 total, 2 open
│
├─ BY ISSUE TYPE
│  ├─ Potholes: 15 (8 resolved, 4 in progress, 3 open)
│  ├─ Streetlights: 12 (10 resolved, 2 open)
│  ├─ Garbage: 8 (6 resolved, 2 open)
│  ├─ Traffic Hazards: 4 (all resolved)
│  └─ Drainage: 3 (1 resolved, 2 in progress)
│
├─ SLA COMPLIANCE
│  ├─ CRITICAL: 100% (2/2 resolved within 4h)
│  ├─ HIGH: 95% (19/20 resolved within 24h)
│  ├─ MEDIUM: 87% (7/8 resolved within 72h)
│  └─ LOW: 100% (100% resolved)
│
└─ AUTHORITY PERFORMANCE
   ├─ Public Works: 18 resolved, avg time: 14h
   ├─ Electricity: 12 resolved, avg time: 8h
   ├─ Sanitation: 8 resolved, avg time: 42h
   ├─ Traffic: 4 resolved, avg time: 6h
   └─ Drainage: 2 resolved (1 in progress), avg time: 28h
```

---

**Visual created to help understand the data model and how everything connects together.**
