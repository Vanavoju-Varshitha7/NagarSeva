# NagarSeva Database Layer Setup Guide

## ✅ Complete — Data & Intelligence Layer Ready

The Data & Intelligence Layer for NagarSeva has been fully set up using SQLite for zero-setup, local data persistence.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

This installs `better-sqlite3` and all required packages.

### 2. Verify the Database Works
```bash
npm run db-test
```

This runs a comprehensive 10-test suite that:
- Creates the local SQLite database (`nagarseva.db`)
- Seeds 3 wards and 5 authorities automatically
- Inserts a sample complaint
- Tests all CRUD operations
- Verifies evidence management and status tracking

**Expected output**: "✅ All tests passed! Database is working correctly."

### 3. Start Using It
```javascript
const { insertComplaint, getComplaintByTicketId } = require('./db');

// Create a complaint
const complaint = insertComplaint({
  ticket_id: 'TICKET-2024-001',
  issue_type: 'pothole',
  description: 'Pothole on main road',
  severity: 'HIGH',
  latitude: 17.3850,
  longitude: 78.4867,
  ward_id: 1,
  confidence: 0.92
});

// Retrieve it
const found = getComplaintByTicketId('TICKET-2024-001');
console.log(found);
```

## What's Included

| File | Purpose |
|------|---------|
| **db.js** | Core database module with all data operations |
| **db-test.js** | Verification test suite (10 comprehensive tests) |
| **nagarseva.db** | Local SQLite database (created automatically on first run) |
| **DATABASE_SETUP.md** | Full technical documentation |
| **package.json** | Updated with `better-sqlite3` dependency |

## Database Schema at a Glance

**Tables:**
- `wards` — City administrative zones (3 pre-seeded)
- `authorities` — Municipal departments (5 per ward: Public Works, Electricity, Sanitation, Traffic, Drainage)
- `complaints` — Citizen complaints with AI classification, severity, status
- `evidence` — Photos and AI analysis results attached to complaints
- `status_history` — Audit trail of all status changes with timestamps

**Pre-Seeded Data:**
- **3 Wards**: Banjara Hills, Madhapur, Kukatpally
- **15 Authorities**: 5 department types × 3 wards
- **SLA Configuration**: CRITICAL (4h), HIGH (24h), MEDIUM (72h), LOW (168h)

## Key Features

✅ **Zero External Setup** — No database server, no config files, runs locally  
✅ **Auto-Initialized** — Tables and seed data created automatically on first run  
✅ **Type-Safe** — Foreign keys and constraints enforced at database level  
✅ **Audit Trail** — Complete status history for every complaint  
✅ **AI-Ready** — Fields for confidence scores, reasoning, and safety risk assessment  
✅ **Location-Aware** — Latitude/longitude for geo-mapping  
✅ **Evidence Management** — Attach multiple photos/files with AI analysis per complaint  

## Available Functions

**Complaints:**
- `insertComplaint(data)` — Create complaint
- `getComplaintById(id)` — Fetch by database ID
- `getComplaintByTicketId(ticketId)` — Fetch by ticket number
- `getAllComplaints(filters)` — Query with filters
- `updateComplaintStatus(id, status, note)` — Update status + history

**Wards & Authorities:**
- `insertWard(data)` — Add ward
- `insertAuthority(data)` — Add authority
- `getAllWards()` — List all wards
- `getAuthoritiesForWard(wardId)` — List ward's authorities
- `getAuthorityForIssueType(issueType, wardId)` — Smart lookup

**Evidence & Tracking:**
- `insertEvidence(data)` — Attach photo/file + AI analysis
- `getEvidenceForComplaint(complaintId)` — Retrieve evidence
- `getStatusHistory(complaintId)` — View all status changes

## Testing the Database

Run the test suite to verify everything works:

```bash
npm run db-test
```

The test covers:
1. ✓ Retrieving pre-seeded wards
2. ✓ Retrieving pre-seeded authorities
3. ✓ Creating a complaint with all fields
4. ✓ Querying by ticket ID
5. ✓ Attaching evidence with AI analysis
6. ✓ Retrieving evidence
7. ✓ Updating complaint status
8. ✓ Viewing status history
9. ✓ Filtering complaints by status
10. ✓ Filtering complaints by severity

All tests verify data integrity, relationships, and timestamp tracking.

## Database File

- **Location**: `nagarseva.db` (in project root)
- **Auto-created**: First time `db.js` is loaded
- **Format**: SQLite 3
- **Size**: ~20KB when empty
- **No password**: Runs locally, not exposed to network

## Next Steps

This database layer is ready for:

1. **API Integration** — Build Express/Node endpoints that use these functions
2. **ML Pipeline** — Feed complaints to AI for auto-classification before storing
3. **Dashboards** — Query the database for real-time analytics
4. **Notifications** — Set up alerts based on SLA breach conditions
5. **Mobile App** — Use the same db.js module if running in Node-based backend

## Technical Details

See **DATABASE_SETUP.md** for:
- Complete schema documentation
- Design rationale
- Advanced usage examples
- Normalization strategy
- Best practices

---

**Ready to build the API layer or ML pipeline next?**
