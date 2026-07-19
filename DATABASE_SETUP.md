# NagarSeva Data & Intelligence Layer

## Overview

The Data & Intelligence Layer for NagarSeva is built using **SQLite** via the `better-sqlite3` npm package. This provides zero-setup, locally-persisted data storage perfect for hackathon demos — no external database server needed.

## Files Created

### 1. **db.js** — Core Database Module
The main database layer that handles all data persistence and retrieval. Features:

- **Auto-initialization**: Creates all tables on first run
- **Auto-seeding**: Populates 3 sample wards and 5 authorities (3 wards × 5 departments)
- **Foreign key constraints**: Ensures referential integrity
- **Automatic timestamp tracking**: `created_at` and `updated_at` on all records

#### Database Schema

**wards**
- `id` (int, PK)
- `name` (text, unique)
- `zone` (text)
- `created_at` (datetime)

**authorities**
- `id` (int, PK)
- `name` (text)
- `department` (text)
- `ward_id` (int, FK to wards)
- `sla_hours` (text/JSON) — stores SLA rules: `{CRITICAL: 4, HIGH: 24, MEDIUM: 72, LOW: 168}` hours
- `created_at` (datetime)

**complaints**
- `id` (int, PK)
- `ticket_id` (text, unique) — human-readable ticket number
- `issue_type` (text)
- `description` (text)
- `severity` (text) — CRITICAL, HIGH, MEDIUM, LOW
- `status` (text) — OPEN, IN_PROGRESS, RESOLVED, CLOSED
- `latitude`, `longitude` (real) — GPS coordinates
- `ward_id` (int, FK to wards)
- `authority_id` (int, FK to authorities)
- `confidence` (real) — AI confidence score (0-1)
- `reasoning` (text) — Why the AI assigned this issue type
- `safety_risk` (text) — Description of safety implications
- `created_at`, `updated_at` (datetime)

**evidence**
- `id` (int, PK)
- `complaint_id` (int, FK to complaints, CASCADE delete)
- `file_path` (text) — Path to uploaded photo/file
- `ai_analysis_json` (text) — JSON string with AI analysis results
- `created_at` (datetime)

**status_history**
- `id` (int, PK)
- `complaint_id` (int, FK to complaints, CASCADE delete)
- `status` (text)
- `note` (text)
- `created_at` (datetime)

#### Exported Functions

**Core Operations:**
- `insertComplaint(data)` — Create a new complaint
- `getComplaintById(id)` — Fetch complaint by database ID
- `getComplaintByTicketId(ticketId)` — Fetch complaint by ticket ID
- `getAllComplaints(filters)` — Get complaints with optional filters (status, severity, ward_id, authority_id, issue_type)
- `updateComplaintStatus(id, status, note)` — Update status and record in history

**Ward & Authority Management:**
- `insertWard(data)` — Create a new ward
- `insertAuthority(data)` — Create a new authority
- `getAllWards()` — Get all wards
- `getAuthoritiesForWard(wardId)` — Get authorities for a specific ward
- `getAuthorityForIssueType(issueType, wardId)` — Smart lookup (e.g., "pothole" → Public Works)

**Evidence & History:**
- `insertEvidence(data)` — Attach evidence to a complaint
- `getEvidenceForComplaint(complaintId)` — Retrieve all evidence for a complaint
- `getStatusHistory(complaintId)` — Get all status transitions with timestamps and notes

**Lifecycle:**
- `closeDatabase()` — Cleanly close the SQLite connection (call on process exit)

#### Pre-Seeded Data

**3 Wards:**
1. Ward 12 - Banjara Hills (North Zone)
2. Ward 5 - Madhapur (South Zone)
3. Ward 8 - Kukatpally (East Zone)

**5 Authorities (per ward):**
1. **Public Works Department** — Handles: potholes, encroachment
2. **Electricity Distribution Company** — Handles: streetlights
3. **Sanitation Department** — Handles: illegal dumping, garbage
4. **Traffic Police Department** — Handles: unsafe areas, traffic hazards
5. **Drainage & Municipal Corporation** — Handles: drainage, waterlogging

All authorities have SLA configuration:
- **CRITICAL**: 4 hours
- **HIGH**: 24 hours
- **MEDIUM**: 72 hours
- **LOW**: 168 hours

### 2. **db-test.js** — Verification Test Script
A standalone test script that validates the entire database layer without needing any server. Runs 10 comprehensive tests:

1. ✓ Get all wards (pre-seeded)
2. ✓ Get authorities for a ward
3. ✓ Insert a sample complaint with all fields
4. ✓ Retrieve complaint by ticket ID
5. ✓ Add evidence (photo + AI analysis) to complaint
6. ✓ Retrieve evidence for complaint
7. ✓ Update complaint status with note
8. ✓ View status history with timestamps
9. ✓ Filter complaints by status
10. ✓ Filter complaints by severity

**Run the test:**
```bash
npm install
npm run db-test
```

Expected output shows all tests passing and creates `nagarseva.db` locally.

### 3. **package.json** — Updated Dependencies
Added `better-sqlite3` version 9.2.2 and `db-test` npm script.

## Database File

- **Location**: `nagarseva.db` (created in project root on first run)
- **Size**: ~20KB (empty with schema)
- **Format**: SQLite 3.x
- **Zero external setup**: No server, no configuration, no environment variables needed

## Usage Example

```javascript
const { insertComplaint, getComplaintByTicketId, updateComplaintStatus } = require('./db');

// Create a complaint
const complaint = insertComplaint({
  ticket_id: 'TICKET-2024-001',
  issue_type: 'pothole',
  description: 'Large pothole on main road',
  severity: 'HIGH',
  latitude: 17.3850,
  longitude: 78.4867,
  ward_id: 1,
  authority_id: 1,
  confidence: 0.92,
  reasoning: 'AI detected road damage pattern'
});

// Retrieve and use
const result = getComplaintByTicketId('TICKET-2024-001');
console.log(result.status);  // 'OPEN'

// Update status
const updated = updateComplaintStatus(
  result.id,
  'IN_PROGRESS',
  'Field team assigned'
);
console.log(updated.status);  // 'IN_PROGRESS'
```

## Design Rationale

**Why SQLite + better-sqlite3?**
- ✅ Zero external dependencies — runs entirely local
- ✅ Single-file database — easy to backup, reset, version control
- ✅ Synchronous API — simpler than async patterns for initial dev
- ✅ Proven for production — used in millions of apps
- ✅ Perfect for hackathon demos — works immediately after npm install

**Why auto-seeding?**
- Eliminates manual setup steps
- Demo data is immediately available
- Tests work out of the box

**Why status history?**
- Audit trail for accountability
- Can show SLA breach timeline
- Enables analytics ("average time to resolve by severity")

**Why confidence + reasoning?**
- Explains AI decisions to users
- Enables feedback loop ("AI was wrong, this is actually X")
- Builds trust in automated classification

## Next Steps

Once this layer is verified, you can:

1. **Build API routes** that use these functions
2. **Add ML inference** to auto-classify issues and assign to authorities
3. **Create dashboards** to query this data
4. **Implement alerts** based on SLA hours and complaint severity

The database layer is ready for production-grade use — it supports transactions, constraints, and proper error handling.
