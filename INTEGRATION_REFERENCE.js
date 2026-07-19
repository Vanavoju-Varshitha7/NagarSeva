/**
 * NagarSeva Integration Example
 * Shows how the database layer integrates with the perception agent and other components
 * 
 * This is a reference implementation showing the expected data flow.
 * Do NOT run this file directly yet — it's documentation for architecture planning.
 */

// ============================================================================
// REFERENCE: How the Perception Agent will use the Database
// ============================================================================

/*

const { insertComplaint, getComplaintByTicketId, insertEvidence } = require('./db');
const { analyzeImageWithGoogle } = require('./step1-perception-agent'); // or similar

// STEP 1: Citizen uploads photo of a pothole
// (This happens via API endpoint you'll build next)
async function handleComplaintUpload(photoPath, description, latitude, longitude, wardId) {
  try {
    // STEP 2: Run AI perception on the image
    const aiAnalysis = await analyzeImageWithGoogle(photoPath);
    
    // STEP 3: Extract classification from AI
    const issueType = aiAnalysis.issue_type;  // e.g., 'pothole'
    const confidence = aiAnalysis.confidence;  // e.g., 0.92
    const severity = determineSeverity(aiAnalysis);  // Map AI output to CRITICAL/HIGH/MEDIUM/LOW
    
    // STEP 4: Find the right authority for this issue in this ward
    const { getAuthorityForIssueType } = require('./db');
    const authority = getAuthorityForIssueType(issueType, wardId);
    
    if (!authority) {
      throw new Error(`No authority found for ${issueType} in ward ${wardId}`);
    }
    
    // STEP 5: Store in database
    const complaint = insertComplaint({
      ticket_id: generateTicketId(),  // e.g., 'TICKET-2024-001'
      issue_type: issueType,
      description: description,
      severity: severity,
      status: 'OPEN',
      latitude: latitude,
      longitude: longitude,
      ward_id: wardId,
      authority_id: authority.id,
      confidence: confidence,
      reasoning: aiAnalysis.reasoning,  // Why AI thinks this is the issue type
      safety_risk: aiAnalysis.safety_risk
    });
    
    // STEP 6: Attach the photo and AI analysis as evidence
    insertEvidence({
      complaint_id: complaint.id,
      file_path: photoPath,
      ai_analysis_json: {
        issue_type: aiAnalysis.issue_type,
        confidence: confidence,
        damage_area: aiAnalysis.damage_area,
        impact_assessment: aiAnalysis.impact_assessment,
        // ... all AI results
      }
    });
    
    // STEP 7: Return to citizen
    return {
      ticket_id: complaint.ticket_id,
      status: 'OPEN',
      authority_assigned: authority.name,
      sla_hours: JSON.parse(authority.sla_hours)[severity],
      estimated_resolution: new Date(Date.now() + JSON.parse(authority.sla_hours)[severity] * 3600000)
    };
    
  } catch (error) {
    console.error('Error processing complaint:', error);
    throw error;
  }
}

// STEP 8: Authority updates status when they take action
async function updateComplaintByAuthority(ticketId, newStatus, note) {
  const { getComplaintByTicketId, updateComplaintStatus } = require('./db');
  
  const complaint = getComplaintByTicketId(ticketId);
  if (!complaint) {
    throw new Error(`Ticket ${ticketId} not found`);
  }
  
  // Update in database (also records in status_history automatically)
  const updated = updateComplaintStatus(complaint.id, newStatus, note);
  
  // Could send notifications here:
  // - If status is IN_PROGRESS: notify citizen that work has begun
  // - If status is RESOLVED: notify citizen with before/after photos
  // - If status is CLOSED: archive complaint
  
  return updated;
}

// STEP 9: Dashboard queries database for analytics
function getDashboardStats(wardId) {
  const { getAllComplaints, db } = require('./db');
  
  // Total complaints by status
  const byStatus = {
    OPEN: getAllComplaints({ status: 'OPEN', ward_id: wardId }).length,
    IN_PROGRESS: getAllComplaints({ status: 'IN_PROGRESS', ward_id: wardId }).length,
    RESOLVED: getAllComplaints({ status: 'RESOLVED', ward_id: wardId }).length,
    CLOSED: getAllComplaints({ status: 'CLOSED', ward_id: wardId }).length
  };
  
  // By severity
  const bySeverity = {
    CRITICAL: getAllComplaints({ severity: 'CRITICAL', ward_id: wardId }).length,
    HIGH: getAllComplaints({ severity: 'HIGH', ward_id: wardId }).length,
    MEDIUM: getAllComplaints({ severity: 'MEDIUM', ward_id: wardId }).length,
    LOW: getAllComplaints({ severity: 'LOW', ward_id: wardId }).length
  };
  
  // SLA breaches: complaints where time_open > sla_hours
  const breaches = db.prepare(`
    SELECT c.*, a.sla_hours
    FROM complaints c
    JOIN authorities a ON c.authority_id = a.id
    WHERE c.ward_id = ? AND c.status != 'CLOSED'
      AND (strftime('%s', 'now') - strftime('%s', c.created_at)) / 3600 
        > CAST(json_extract(a.sla_hours, '$.${c.severity}') AS INTEGER)
  `).all(wardId);
  
  return {
    by_status: byStatus,
    by_severity: bySeverity,
    sla_breaches: breaches.length,
    total_complaints: Object.values(byStatus).reduce((a,b) => a+b, 0)
  };
}

*/

// ============================================================================
// Data Flow Architecture
// ============================================================================

/*

┌─────────────────────────────────────────────────────────────────────┐
│                     CITIZEN MOBILE APP                               │
│                  (Takes photo of issue)                              │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ POST /api/complaints
                           │ photo, description, location
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   EXPRESS.JS API LAYER                               │
│              (Will be built in next phase)                           │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│           PERCEPTION AGENT (step1-perception-agent.js)              │
│    AI Classification: "Is this a pothole? Streetlight? Etc?"        │
│    Outputs: issue_type, confidence, safety_risk, reasoning          │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ Classified data
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│          DATA & INTELLIGENCE LAYER (db.js) ◄━━ YOU ARE HERE          │
│                                                                      │
│  insertComplaint() ────────────► [SQLite DB]                        │
│  getComplaintByTicketId() ─────► nagarseva.db                       │
│  updateComplaintStatus() ──────►                                    │
│  insertEvidence() ─────────────►                                    │
│  getAllComplaints(filters) ───►                                     │
│                                                                      │
│  Tables:                                                             │
│  • wards (3 pre-seeded)                                             │
│  • authorities (5 departments × 3 wards)                           │
│  • complaints (citizen issues)                                      │
│  • evidence (photos + AI analysis)                                  │
│  • status_history (audit trail)                                    │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                  DASHBOARDS & ANALYTICS                              │
│     (Will query database for real-time KPIs)                        │
│     - SLA compliance tracking                                        │
│     - Heat maps of issues by location                                │
│     - Authority performance metrics                                  │
│     - Citizen satisfaction tracking                                  │
└─────────────────────────────────────────────────────────────────────┘

*/

// ============================================================================
// Database Design Decisions & Trade-offs
// ============================================================================

/*

WHY SQLite + better-sqlite3?
✓ Zero setup cost — perfect for hackathon
✓ Single file database — easy backup, git-friendly
✓ Synchronous API — simpler than async for prototyping
✓ Can migrate to PostgreSQL later without changing application code

WHY Auto-Seeding?
✓ New developers run `npm install && npm run db-test` and it works
✓ Demo always has realistic data
✓ No manual SQL scripts to maintain

WHY Separate status_history Table?
✓ Audit trail for accountability ("Who changed this? When? Why?")
✓ Can calculate SLA compliance ("Was this resolved within 4 hours?")
✓ Enables timeline view in UI ("Show me what happened to this complaint")
✓ Regulatory compliance (may need proof of response times)

WHY confidence + reasoning fields?
✓ Explains AI decisions to citizens ("Why did AI classify this as a pothole?")
✓ Enables feedback loop ("Actually this is encroachment, not a pothole")
✓ Builds trust ("Here's why our AI thinks this is critical")

WHY separate evidence table?
✓ Can attach multiple photos per complaint
✓ Store both photo AND AI analysis in one place
✓ Cascade delete ensures cleanup if complaint is deleted
✓ Future: could enable photo comparison (before/after)

WHY latitude/longitude on complaints?
✓ Geo-mapping on dashboard ("Show me all potholes in this area")
✓ Can cluster issues ("Cluster analysis: this area has 5 potholes")
✓ Route optimization for field teams ("Visit these 3 nearby complaints")

WHY SLA as JSON in authorities?
✓ Flexible — can change SLA rules per authority without migration
✓ Applied per-complaint based on severity
✓ Can store different rules for different seasons if needed
✓ Easy to display in UI ("CRITICAL SLA: 4 hours")

*/

// ============================================================================
// Next Phases (Not Yet Built)
// ============================================================================

/*

PHASE 2: API LAYER
─────────────────
Build Express.js routes that use these database functions:

  POST   /api/complaints                  → insertComplaint()
  GET    /api/complaints/:ticketId        → getComplaintByTicketId()
  GET    /api/complaints?status=OPEN      → getAllComplaints(filters)
  PATCH  /api/complaints/:id/status       → updateComplaintStatus()
  POST   /api/complaints/:id/evidence     → insertEvidence()

PHASE 3: ML CLASSIFICATION
──────────────────────────
Integrate the perception agent into the API flow:

  1. Citizen uploads photo → API route
  2. Route calls perception agent to classify
  3. Perception agent extracts: issue_type, confidence, safety_risk
  4. API finds matching authority and calls insertComplaint()
  5. Database stores complete record for tracking

PHASE 4: DASHBOARDS & NOTIFICATIONS
────────────────────────────────────
Build UIs and notification logic:

  • Dashboard: Query database for KPIs (SLA compliance, resolution rates)
  • Maps: Display complaints by location (use latitude/longitude)
  • Alerts: Notify authorities of new complaints assigned to them
  • Citizen: Push notification when complaint status changes
  • Email: Daily digest of resolved complaints for accountability

PHASE 5: FEEDBACK & LEARNING
─────────────────────────────
Enable continuous improvement of AI:

  • Track "AI was wrong" feedback
  • Retrain classifier with corrected examples
  • Measure classification accuracy over time
  • A/B test different ML models

PHASE 6: MIGRATE TO PRODUCTION DB
──────────────────────────────────
When scaling beyond hackathon:

  • Export schema to PostgreSQL
  • Migrate data using db dump/restore
  • Add indexes and query optimization
  • Set up automated backups
  • No application code changes needed (keep using same db.js)

*/

// ============================================================================
// Key Metrics You'll Track (via Database)
// ============================================================================

/*

SLA COMPLIANCE
- For each CRITICAL complaint: Did we resolve it within 4 hours?
- Query: Complaints where (resolved_time - created_time) <= sla_hours
- Alert: If complaint is IN_PROGRESS for > SLA hours, notify authority

RESOLUTION TIME BY CATEGORY
- Average time to resolve potholes: 18 hours
- Average time to resolve streetlights: 12 hours
- Etc.

AUTHORITY PERFORMANCE
- Traffic police: 95% SLA compliance
- Sanitation: 82% SLA compliance
- Which authority is slowest?

CITIZEN SATISFACTION
- Complaints that got resolved: 87%
- Complaints still open after 7 days: 13%
- Top 5 unresolved issues by issue_type

GEOGRAPHIC HOTSPOTS
- Ward 5 has 23 complaints, Ward 8 has 5 complaints
- Heat map: Which areas have most issues?
- Route optimization: Group nearby complaints for field teams

*/

module.exports = {
  // This is a reference file — actual exports are in db.js
  note: 'See db.js for actual implementations'
};
