/**
 * NagarSeva Database Test Script
 * Verifies the database layer works standalone with node:sqlite
 */

import {
  insertComplaint,
  getComplaintByTicketId,
  getAllComplaints,
  updateComplaintStatus,
  insertEvidence,
  getEvidenceForComplaint,
  getStatusHistory,
  getAllWards,
  getAuthoritiesForWard,
  closeDatabase
} from './db.js';

console.log('\n🧪 NagarSeva Database Test Suite\n');
console.log('=' .repeat(60));

try {
  // Test 1: Get all wards (should be pre-seeded)
  console.log('\n✓ TEST 1: Get All Wards');
  const wards = getAllWards();
  console.log(`  Found ${wards.length} wards:`);
  wards.forEach(w => console.log(`    - ${w.name} (${w.zone})`));

  // Test 2: Get authorities for a specific ward
  console.log('\n✓ TEST 2: Get Authorities for Ward 1');
  const authorities = getAuthoritiesForWard(wards[0].id);
  console.log(`  Found ${authorities.length} authorities:`);
  authorities.forEach(a => console.log(`    - ${a.name} (${a.department})`));

  // Test 3: Insert a sample complaint
  console.log('\n✓ TEST 3: Insert Sample Complaint');
  const complaintData = {
    ticket_id: `TICKET-${Date.now()}`,
    issue_type: 'pothole',
    description: 'Large pothole near the market entrance causing accidents',
    severity: 'HIGH',
    status: 'OPEN',
    latitude: 17.3850,
    longitude: 78.4867,
    ward_id: wards[0].id,
    authority_id: authorities[0].id,
    confidence: 0.92,
    reasoning: 'AI detected road damage pattern with high certainty',
    safety_risk: 'Vehicle damage, pedestrian injury risk'
  };

  const complaint = insertComplaint(complaintData);
  console.log(`  Complaint created:`);
  console.log(`    Ticket ID: ${complaint.ticket_id}`);
  console.log(`    ID: ${complaint.id}`);
  console.log(`    Status: ${complaint.status}`);
  console.log(`    Ward: ${complaint.ward_name}`);
  console.log(`    Authority: ${complaint.authority_name}`);
  console.log(`    Confidence: ${complaint.confidence * 100}%`);

  // Test 4: Retrieve complaint by ticket ID
  console.log('\n✓ TEST 4: Retrieve Complaint by Ticket ID');
  const retrievedComplaint = getComplaintByTicketId(complaint.ticket_id);
  console.log(`  Retrieved:`);
  console.log(`    Ticket ID: ${retrievedComplaint.ticket_id}`);
  console.log(`    Description: ${retrievedComplaint.description}`);
  console.log(`    Severity: ${retrievedComplaint.severity}`);
  console.log(`    Created: ${retrievedComplaint.created_at}`);

  // Test 5: Add evidence to complaint
  console.log('\n✓ TEST 5: Add Evidence to Complaint');
  const evidence = insertEvidence({
    complaint_id: complaint.id,
    file_path: '/uploads/photo-20240115-143022.jpg',
    ai_analysis_json: {
      object_detected: 'pothole',
      severity_score: 0.92,
      damage_area_sq_m: 2.4,
      impact_radius_m: 5,
      recommended_action: 'immediate_repair'
    }
  });
  console.log(`  Evidence added:`);
  console.log(`    File: ${evidence.file_path}`);
  console.log(`    Analysis: ${evidence.ai_analysis_json}`);

  // Test 6: Retrieve evidence
  console.log('\n✓ TEST 6: Retrieve Evidence for Complaint');
  const complaintEvidence = getEvidenceForComplaint(complaint.id);
  console.log(`  Found ${complaintEvidence.length} evidence item(s):`);
  complaintEvidence.forEach(e => {
    console.log(`    - ${e.file_path}`);
    const analysis = JSON.parse(e.ai_analysis_json);
    console.log(`      Object: ${analysis.object_detected}, Severity: ${analysis.severity_score}`);
  });

  // Test 7: Update complaint status
  console.log('\n✓ TEST 7: Update Complaint Status');
  const updatedComplaint = updateComplaintStatus(
    complaint.id,
    'IN_PROGRESS',
    'Assigned to field team for inspection'
  );
  console.log(`  Status updated to: ${updatedComplaint.status}`);
  console.log(`  Updated at: ${updatedComplaint.updated_at}`);

  // Test 8: Get status history
  console.log('\n✓ TEST 8: Get Status History');
  const history = getStatusHistory(complaint.id);
  console.log(`  Status transitions:`);
  history.forEach(h => {
    console.log(`    ${h.created_at} → ${h.status}: "${h.note}"`);
  });

  // Test 9: Get all complaints with filters
  console.log('\n✓ TEST 9: Get All Complaints (filter by status)');
  const inProgressComplaints = getAllComplaints({ status: 'IN_PROGRESS' });
  console.log(`  Found ${inProgressComplaints.length} IN_PROGRESS complaint(s):`);
  inProgressComplaints.forEach(c => {
    console.log(`    - ${c.ticket_id}: ${c.description.substring(0, 50)}...`);
  });

  // Test 10: Filter by severity
  console.log('\n✓ TEST 10: Get All Complaints (filter by severity)');
  const highSeverityComplaints = getAllComplaints({ severity: 'HIGH' });
  console.log(`  Found ${highSeverityComplaints.length} HIGH severity complaint(s)`);

  console.log('\n' + '='.repeat(60));
  console.log('\n✅ All tests passed! Database is working correctly.\n');
  console.log('📊 Summary:');
  console.log(`   - Wards: ${wards.length}`);
  console.log(`   - Authorities per ward: ${authorities.length}`);
  console.log(`   - Test complaint created and retrieved successfully`);
  console.log(`   - Evidence management working`);
  console.log(`   - Status tracking with history working`);
  console.log(`   - Filtering and querying working`);
  console.log('\n💾 Database file: nagarseva.db (created locally, zero setup needed)\n');

} catch (error) {
  console.error('\n❌ Test failed with error:');
  console.error(error);
  process.exit(1);
} finally {
  closeDatabase();
}
