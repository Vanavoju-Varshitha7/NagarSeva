/**
 * NagarSeva Data & Intelligence Layer
 * SQLite database using Node's built-in node:sqlite module (Node 22+)
 * Zero native compilation needed, runs entirely locally
 */

import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';


const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize database file locally
const dbPath = path.join(__dirname, 'nagarseva.db');
const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON');

/**
 * Initialize database schema on first run
 */
function initializeDatabase() {
  // Create wards table
  db.exec(`
    CREATE TABLE IF NOT EXISTS wards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      zone TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create authorities table
  db.exec(`
    CREATE TABLE IF NOT EXISTS authorities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      ward_id INTEGER NOT NULL,
      sla_hours TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ward_id) REFERENCES wards(id)
    )
  `);

  // Create complaints table
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT NOT NULL UNIQUE,
      issue_type TEXT NOT NULL,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      latitude REAL,
      longitude REAL,
      ward_id INTEGER,
      authority_id INTEGER,
      confidence REAL,
      reasoning TEXT,
      safety_risk TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ward_id) REFERENCES wards(id),
      FOREIGN KEY (authority_id) REFERENCES authorities(id)
    )
  `);

  // Create evidence table
  db.exec(`
    CREATE TABLE IF NOT EXISTS evidence (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id INTEGER NOT NULL,
      file_path TEXT NOT NULL,
      ai_analysis_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    )
  `);

  // Create status_history table
  db.exec(`
    CREATE TABLE IF NOT EXISTS status_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    )
  `);

  // Create users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'citizen',
      ward_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ward_id) REFERENCES wards(id)
    )
  `);

  // Create emergencies table
  db.exec(`
    CREATE TABLE IF NOT EXISTS emergencies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT NOT NULL UNIQUE,
      emergency_type TEXT NOT NULL,
      description TEXT,
      latitude REAL,
      longitude REAL,
      user_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'URGENT',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Seed initial data if wards are empty
  const wardCount = db.prepare('SELECT COUNT(*) as count FROM wards').all()[0];
  if (wardCount.count === 0) {
    seedInitialData();
  }

  // Seed admin user if no users exist
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').all()[0];
  if (userCount.count === 0) {
    seedAdminUser();
  }
  
  // Always try to seed sample citizen and emergencies
  // (seedSampleCitizen checks if citizen already exists)
  // (seedSampleEmergencies checks if emergencies already exist)
  seedSampleCitizen();
  seedSampleEmergencies();

  // DIAGNOSTIC: Log seeded data counts
  const complaintCount = db.prepare('SELECT COUNT(*) as count FROM complaints').all()[0]?.count || 0;
  const emergencyCount = db.prepare('SELECT COUNT(*) as count FROM emergencies').all()[0]?.count || 0;
  const userCount2 = db.prepare('SELECT COUNT(*) as count FROM users').all()[0]?.count || 0;
  const wardCount2 = db.prepare('SELECT COUNT(*) as count FROM wards').all()[0]?.count || 0;
  
  console.log('📊 DATABASE SEED STATUS ON STARTUP:');
  console.log(`   ├─ Wards: ${wardCount2}`);
  console.log(`   ├─ Users: ${userCount2}`);
  console.log(`   ├─ Complaints: ${complaintCount} (should be ~14)`);
  console.log(`   └─ Emergencies: ${emergencyCount} (should be ~3)`);
  
  if (complaintCount === 0) {
    console.log('⚠️  WARNING: No complaints in database! Seed data may have failed.');
  }
  
  if (emergencyCount === 0) {
    console.log('⚠️  WARNING: No emergencies in database! Seeding may have failed.');
  }

}




/**
 * Seed the database with initial wards and authorities
 */
function seedInitialData() {
  // Insert wards
  const insertWardStmt = db.prepare('INSERT INTO wards (name, zone) VALUES (?, ?)');
  const ward1 = insertWardStmt.run('Ward 12 - Banjara Hills', 'North Zone');
  const ward2 = insertWardStmt.run('Ward 5 - Madhapur', 'South Zone');
  const ward3 = insertWardStmt.run('Ward 8 - Kukatpally', 'East Zone');

  // SLA rules: CRITICAL 4hrs, HIGH 24hrs, MEDIUM 72hrs, LOW 168hrs
  const slaHours = JSON.stringify({
    CRITICAL: 4,
    HIGH: 24,
    MEDIUM: 72,
    LOW: 168
  });

  // Insert authorities
  const insertAuthStmt = db.prepare(
    'INSERT INTO authorities (name, department, ward_id, sla_hours) VALUES (?, ?, ?, ?)'
  );

  // Get IDs from inserted wards
  const wards = db.prepare('SELECT id FROM wards ORDER BY name').all();
  const wardIds = wards.map(w => w.id);

  // Create authorities for each ward
  wardIds.forEach(wardId => {
    // Public Works (potholes, encroachment)
    insertAuthStmt.run('Public Works Department', 'Public Works', wardId, slaHours);
    // Electricity Department (streetlights)
    insertAuthStmt.run('Electricity Distribution Company', 'Electricity', wardId, slaHours);
    // Sanitation Department (illegal dumping)
    insertAuthStmt.run('Sanitation Department', 'Sanitation', wardId, slaHours);
    // Traffic Police (unsafe areas)
    insertAuthStmt.run('Traffic Police Department', 'Traffic', wardId, slaHours);
    // Drainage / Municipal Corporation (drainage)
    insertAuthStmt.run('Drainage & Municipal Corporation', 'Drainage', wardId, slaHours);
  });

  console.log('✓ Database seeded with 3 wards and 5 authorities (3 wards × 5 departments)');

  // Seed sample complaints
  seedSampleComplaints();
}


/**
 * Seed sample complaints for demonstration
 * Creates realistic complaints across all wards with different issue types and severities
 */
function seedSampleComplaints() {
  try {
    // Check if sample data already exists
    const existingComplaints = db.prepare('SELECT COUNT(*) as count FROM complaints').all()[0];
    if (existingComplaints.count > 0) {
      console.log('ℹ Sample complaints already exist, skipping seed');
      return;
    }

    // Get all wards
    const wards = db.prepare('SELECT id, name FROM wards ORDER BY id').all();
    if (wards.length === 0) {
      console.log('✗ No wards found, cannot seed complaints');
      return;
    }

    const wardMap = {};
    wards.forEach(w => wardMap[w.id] = w.name);

    // Helper to create date N days ago
    const daysAgo = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return d.toISOString();
    };

    // Sample data for realistic Hyderabad locations with dates spread over 2-3 weeks
    const samples = [
      // Ward 1: Banjara Hills complaints
      {
        issue_type: 'pothole',
        description: 'Large pothole on road near Banjara Hills market, car tire damaged',
        severity: 'CRITICAL',
        status: 'OPEN',
        latitude: 17.4025,
        longitude: 78.4665,
        ward_id: wards[0].id,
        confidence: 0.95,
        reasoning: 'Clear visible pothole in road surface, multiple tire damage reports',
        created_at: daysAgo(1)
      },
      {
        issue_type: 'streetlight',
        description: 'Streetlight near Hill Fort Road is not functioning for 2 weeks',
        severity: 'HIGH',
        status: 'OPEN',
        latitude: 17.4089,
        longitude: 78.4712,
        ward_id: wards[0].id,
        confidence: 0.88,
        reasoning: 'Multiple reports of darkness at night, safety hazard confirmed',
        created_at: daysAgo(5)
      },
      {
        issue_type: 'illegal_dumping',
        description: 'Garbage dumped near community park behind Banjara public school',
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        latitude: 17.4012,
        longitude: 78.4758,
        ward_id: wards[0].id,
        confidence: 0.92,
        reasoning: 'Unsegregated waste dumped, health hazard identified',
        created_at: daysAgo(3)
      },
      {
        issue_type: 'drainage',
        description: 'Water stagnation near Banjara Hills junction after rain',
        severity: 'MEDIUM',
        status: 'RESOLVED',
        latitude: 17.4067,
        longitude: 78.4802,
        ward_id: wards[0].id,
        confidence: 0.85,
        reasoning: 'Blocked drainage pipe identified and cleared',
        created_at: daysAgo(14)
      },
      {
        issue_type: 'encroachment',
        description: 'Unauthorized structure built on public road near Market Street',
        severity: 'CRITICAL',
        status: 'OPEN',
        latitude: 17.4041,
        longitude: 78.4685,
        ward_id: wards[0].id,
        confidence: 0.93,
        reasoning: 'Illegal construction blocking public thoroughfare, immediate action needed',
        created_at: daysAgo(2)
      },

      // Ward 2: Madhapur complaints
      {
        issue_type: 'pothole',
        description: 'Multiple potholes on Madhapur main road near Tech Park',
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        latitude: 17.3825,
        longitude: 78.4785,
        ward_id: wards[1].id,
        confidence: 0.90,
        reasoning: 'Heavy traffic area, potholes causing congestion and accidents',
        created_at: daysAgo(4)
      },
      {
        issue_type: 'streetlight',
        description: 'Three consecutive streetlights down on Madhapur Road',
        severity: 'MEDIUM',
        status: 'SUBMITTED',
        latitude: 17.3847,
        longitude: 78.4812,
        ward_id: wards[1].id,
        confidence: 0.89,
        reasoning: 'Dark stretch reported as safety risk, intermittent failures',
        created_at: daysAgo(8)
      },
      {
        issue_type: 'illegal_dumping',
        description: 'Overflowing garbage bins at Madhapur bus stop',
        severity: 'MEDIUM',
        status: 'IN_PROGRESS',
        latitude: 17.3796,
        longitude: 78.4768,
        ward_id: wards[1].id,
        confidence: 0.87,
        reasoning: 'Sanitation collection missed, overflow causing health hazard',
        created_at: daysAgo(6)
      },
      {
        issue_type: 'drainage',
        description: 'Severe waterlogging on Madhapur Lane after heavy rainfall',
        severity: 'CRITICAL',
        status: 'OPEN',
        latitude: 17.3814,
        longitude: 78.4743,
        ward_id: wards[1].id,
        confidence: 0.94,
        reasoning: 'Drainage system failure, houses affected, immediate intervention required',
        created_at: daysAgo(2)
      },
      {
        issue_type: 'encroachment',
        description: 'Construction debris dumped near Madhapur residential area',
        severity: 'LOW',
        status: 'RESOLVED',
        latitude: 17.3856,
        longitude: 78.4823,
        ward_id: wards[1].id,
        confidence: 0.86,
        reasoning: 'Illegal construction waste cleared by corporation',
        created_at: daysAgo(21)
      },

      // Ward 3: Kukatpally complaints
      {
        issue_type: 'pothole',
        description: 'Dangerous pothole causing vehicle breakdowns on Kukatpally main road',
        severity: 'CRITICAL',
        status: 'IN_PROGRESS',
        latitude: 17.4325,
        longitude: 78.4612,
        ward_id: wards[2].id,
        confidence: 0.96,
        reasoning: 'Multiple vehicle damage complaints, repaving work started',
        created_at: daysAgo(7)
      },
      {
        issue_type: 'unsafe_area',
        description: 'Streetlight malfunction at Kukatpally junction causing safety issues',
        severity: 'MEDIUM',
        status: 'SUBMITTED',
        latitude: 17.4358,
        longitude: 78.4634,
        ward_id: wards[2].id,
        confidence: 0.84,
        reasoning: 'Intermittent lighting, reported as accident risk',
        created_at: daysAgo(10)
      },
      {
        issue_type: 'encroachment',
        description: 'Illegal shops set up on public pathway in Kukatpally market',
        severity: 'HIGH',
        status: 'OPEN',
        latitude: 17.4287,
        longitude: 78.4598,
        ward_id: wards[2].id,
        confidence: 0.89,
        reasoning: 'Obstruction of public movement, commercial encroachment blocking access',
        created_at: daysAgo(9)
      },
      {
        issue_type: 'drainage',
        description: 'Drainage system blockage causing water accumulation on Kukatpally Street',
        severity: 'LOW',
        status: 'SUBMITTED',
        latitude: 17.4301,
        longitude: 78.4575,
        ward_id: wards[2].id,
        confidence: 0.81,
        reasoning: 'Minor blockage reported, routine maintenance scheduled',
        created_at: daysAgo(12)
      }
    ];

    // Insert sample complaints
    const insertStmt = db.prepare(`
      INSERT INTO complaints (
        ticket_id, issue_type, description, severity, status,
        latitude, longitude, ward_id, authority_id, confidence, reasoning, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let insertedCount = 0;
    samples.forEach((sample, index) => {
      const ticketId = `NGS-2026-${String(100001 + index).padStart(6, '0')}`;

      // Get authority for this issue type and ward
      const authority = getAuthorityForIssueType(sample.issue_type, sample.ward_id);
      const authorityId = authority ? authority.id : null;

      const result = insertStmt.run(
        ticketId,
        sample.issue_type,
        sample.description,
        sample.severity,
        sample.status,
        sample.latitude,
        sample.longitude,
        sample.ward_id,
        authorityId,
        sample.confidence,
        sample.reasoning,
        sample.created_at,
        sample.created_at // updated_at same as created_at initially
      );

      // Add status history
      const historyStmt = db.prepare(`
        INSERT INTO status_history (complaint_id, status, note)
        VALUES (?, ?, ?)
      `);
      historyStmt.run(result.lastInsertRowid, sample.status, 'Sample complaint created');

      insertedCount++;
    });

    console.log(`✓ Seeded ${insertedCount} sample complaints across all wards`);
  } catch (error) {
    console.error('Error seeding sample complaints:', error);
  }
}

/**
 * Seed a sample citizen user for emergencies
 * Creates a test citizen account if it doesn't already exist
 */
function seedSampleCitizen() {

  try {
    // Check if sample citizen already exists by email
    const existingCitizen = getUserByEmail('citizen@example.com');
    if (existingCitizen) {
      console.log('[SEED] ℹ Sample citizen already exists, skipping seed');
      return existingCitizen;
    }

    console.log('[SEED] Creating sample citizen user...');

    // Create sample citizen user
    const citizen = createUser({
      name: 'Test Citizen',
      email: 'citizen@example.com',
      password: 'citizen123',
      role: 'citizen',
      ward_id: null
    });

    if (!citizen) {
      console.error('[SEED] ✗ Failed to create citizen user');
      return null;
    }

    console.log(`✓ Sample citizen user created: citizen@example.com / citizen123 (ID: ${citizen.id})`);
    return citizen;
  } catch (error) {
    console.error('[SEED] Error seeding sample citizen:', error.message);
    console.error('[SEED] Stack:', error.stack);
    return null;
  }
}


/**
 * Seed sample emergencies for demonstration
 * Creates realistic emergencies across different wards
 */
/**
 * Seed sample emergencies for demonstration
 * Creates realistic emergencies across different wards
 */
function seedSampleEmergencies() {
  try {
    // Check if sample emergencies already exist
    const existingEmergencies = db.prepare('SELECT COUNT(*) as count FROM emergencies').all()[0];
    if (existingEmergencies.count > 0) {
      console.log('ℹ Sample emergencies already exist, skipping seed');
      return;
    }

    console.log('[SEED] Starting seedSampleEmergencies...');

    // Get or create sample citizen
    let citizen = getUserByEmail('citizen@example.com');
    if (!citizen) {
      console.log('[SEED] Citizen not found, creating...');
      citizen = seedSampleCitizen();
    } else {
      console.log('[SEED] Citizen already exists, using existing account');
    }

    if (!citizen) {
      console.error('[SEED] ✗ Cannot seed emergencies: failed to get/create citizen user');
      return;
    }

    const citizenId = citizen.id;
    console.log(`[SEED] Using citizen ID: ${citizenId}`);

    // Get all wards
    const wards = db.prepare('SELECT id, name FROM wards ORDER BY id').all();
    if (wards.length < 3) {
      console.error(`[SEED] ✗ Not enough wards for sample emergencies (found ${wards.length}, need 3)`);
      return;
    }

    console.log(`[SEED] Found ${wards.length} wards`);

    // Helper to create date N hours ago
    const hoursAgo = (n) => {
      const d = new Date();
      d.setHours(d.getHours() - n);
      return d.toISOString();
    };

    // Sample emergencies
    const emergencies = [
      {
        emergency_type: 'fire',
        description: 'Fire outbreak reported at commercial complex in Banjara Hills',
        latitude: 17.4041,
        longitude: 78.4685,
        ward_id: wards[0].id,
        created_at: hoursAgo(6)
      },
      {
        emergency_type: 'flood',
        description: 'Severe flooding in low-lying area near Madhapur after heavy rainfall',
        latitude: 17.3814,
        longitude: 78.4743,
        ward_id: wards[1].id,
        created_at: hoursAgo(12)
      },
      {
        emergency_type: 'ambulance',
        description: 'Medical emergency response required at Kukatpally residential area',
        latitude: 17.4325,
        longitude: 78.4612,
        ward_id: wards[2].id,
        created_at: hoursAgo(3)
      }
    ];

    const insertStmt = db.prepare(`
      INSERT INTO emergencies (
        ticket_id, emergency_type, description, latitude, longitude, user_id, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let insertedCount = 0;
    emergencies.forEach((emergency, index) => {
      const ticketId = `EMG-2026-${String(50001 + index).padStart(6, '0')}`;

      try {
        insertStmt.run(
          ticketId,
          emergency.emergency_type,
          emergency.description,
          emergency.latitude,
          emergency.longitude,
          citizenId,
          'URGENT',
          emergency.created_at,
          emergency.created_at
        );
        insertedCount++;
        console.log(`[SEED]   ✓ Created emergency: ${ticketId}`);
      } catch (err) {
        console.error(`[SEED]   ✗ Failed to insert emergency ${index}:`, err.message);
      }
    });

    console.log(`✓ Seeded ${insertedCount} sample emergencies across all wards`);
  } catch (error) {
    console.error('[SEED] Error seeding sample emergencies:', error.message);
    console.error('[SEED] Stack:', error.stack);
  }
}



/**
 * Insert a new complaint into the database
 * @param {Object} data - Complaint data
 * @returns {Object} Inserted complaint with ID
 */
function insertComplaint(data) {
  const stmt = db.prepare(`
    INSERT INTO complaints (
      ticket_id, issue_type, description, severity, status,
      latitude, longitude, ward_id, authority_id, confidence, reasoning, safety_risk
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.ticket_id,
    data.issue_type,
    data.description,
    data.severity || 'MEDIUM',
    data.status || 'OPEN',
    data.latitude || null,
    data.longitude || null,
    data.ward_id || null,
    data.authority_id || null,
    data.confidence || null,
    data.reasoning || null,
    data.safety_risk || null
  );

  // Get the last inserted ID (node:sqlite uses lastInsertRowid)
  const complaintId = result.lastInsertRowid;

  // Insert initial status history entry
  const historyStmt = db.prepare(`
    INSERT INTO status_history (complaint_id, status, note)
    VALUES (?, ?, ?)
  `);
  historyStmt.run(complaintId, data.status || 'OPEN', 'Complaint created');

  return getComplaintById(complaintId);
}

/**
 * Get a complaint by its ID
 * @param {number} id - Complaint ID
 * @returns {Object} Complaint object
 */
function getComplaintById(id) {
  const stmt = db.prepare(`
    SELECT c.*, w.name as ward_name, a.name as authority_name, a.department
    FROM complaints c
    LEFT JOIN wards w ON c.ward_id = w.id
    LEFT JOIN authorities a ON c.authority_id = a.id
    WHERE c.id = ?
  `);
  const results = stmt.all(id);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get a complaint by its ticket ID
 * @param {string} ticketId - Ticket ID
 * @returns {Object} Complaint object
 */
function getComplaintByTicketId(ticketId) {
  const stmt = db.prepare(`
    SELECT c.*, w.name as ward_name, a.name as authority_name, a.department
    FROM complaints c
    LEFT JOIN wards w ON c.ward_id = w.id
    LEFT JOIN authorities a ON c.authority_id = a.id
    WHERE c.ticket_id = ?
  `);
  const results = stmt.all(ticketId);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get all complaints with optional filters
 * @param {Object} filters - Filter options (status, severity, ward_id, authority_id, issue_type)
 * @returns {Array} Array of complaint objects
 */
function getAllComplaints(filters = {}) {
  let query = `
    SELECT c.*, w.name as ward_name, a.name as authority_name, a.department
    FROM complaints c
    LEFT JOIN wards w ON c.ward_id = w.id
    LEFT JOIN authorities a ON c.authority_id = a.id
    WHERE 1=1
  `;

  const params = [];

  if (filters.status) {
    query += ' AND c.status = ?';
    params.push(filters.status);
  }

  if (filters.severity) {
    query += ' AND c.severity = ?';
    params.push(filters.severity);
  }

  if (filters.ward_id) {
    query += ' AND c.ward_id = ?';
    params.push(filters.ward_id);
  }

  if (filters.authority_id) {
    query += ' AND c.authority_id = ?';
    params.push(filters.authority_id);
  }

  if (filters.issue_type) {
    query += ' AND c.issue_type = ?';
    params.push(filters.issue_type);
  }

  query += ' ORDER BY c.created_at DESC';

  const stmt = db.prepare(query);
  return stmt.all(...params);
}

/**
 * Update complaint status and record in history
 * @param {number} id - Complaint ID
 * @param {string} status - New status
 * @param {string} note - Status update note
 * @returns {Object} Updated complaint
 */
function updateComplaintStatus(id, status, note = '') {
  // Update complaint
  const updateStmt = db.prepare(`
    UPDATE complaints
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  updateStmt.run(status, id);

  // Record in history
  const historyStmt = db.prepare(`
    INSERT INTO status_history (complaint_id, status, note)
    VALUES (?, ?, ?)
  `);
  historyStmt.run(id, status, note);

  return getComplaintById(id);
}

/**
 * Insert a new ward
 * @param {Object} data - Ward data (name, zone)
 * @returns {Object} Inserted ward
 */
function insertWard(data) {
  const stmt = db.prepare('INSERT INTO wards (name, zone) VALUES (?, ?)');
  const result = stmt.run(data.name, data.zone);
  const wardId = result.lastInsertRowid;
  const wardStmt = db.prepare('SELECT * FROM wards WHERE id = ?');
  const wards = wardStmt.all(wardId);
  return wards.length > 0 ? wards[0] : null;
}

/**
 * Insert a new authority
 * @param {Object} data - Authority data (name, department, ward_id, sla_hours)
 * @returns {Object} Inserted authority
 */
function insertAuthority(data) {
  const stmt = db.prepare(`
    INSERT INTO authorities (name, department, ward_id, sla_hours)
    VALUES (?, ?, ?, ?)
  `);
  const slaHours = typeof data.sla_hours === 'string' ? data.sla_hours : JSON.stringify(data.sla_hours);
  const result = stmt.run(data.name, data.department, data.ward_id, slaHours);
  const authId = result.lastInsertRowid;
  const authStmt = db.prepare('SELECT * FROM authorities WHERE id = ?');
  const authorities = authStmt.all(authId);
  return authorities.length > 0 ? authorities[0] : null;
}

/**
 * Get authority for a specific issue type and ward
 * @param {string} issueType - Type of issue (e.g., 'pothole', 'streetlight')
 * @param {number} wardId - Ward ID
 * @returns {Object} Authority object
 */
function getAuthorityForIssueType(issueType, wardId) {
  // Map issue types to departments
  const issueTypeToDepartment = {
    'pothole': 'Public Works',
    'potholes': 'Public Works',
    'encroachment': 'Public Works',
    'streetlight': 'Electricity',
    'streetlights': 'Electricity',
    'illegal_dumping': 'Sanitation',
    'garbage': 'Sanitation',
    'unsafe_area': 'Traffic',
    'unsafe': 'Traffic',
    'traffic_hazard': 'Traffic',
    'drainage': 'Drainage',
    'waterlogging': 'Drainage'
  };

  const department = issueTypeToDepartment[issueType.toLowerCase()] || null;

  if (!department) {
    return null;
  }

  const stmt = db.prepare(`
    SELECT * FROM authorities
    WHERE department = ? AND ward_id = ?
    LIMIT 1
  `);

  const results = stmt.all(department, wardId);
  return results.length > 0 ? results[0] : null;
}

/**
 * Insert evidence for a complaint
 * @param {Object} data - Evidence data (complaint_id, file_path, ai_analysis_json)
 * @returns {Object} Inserted evidence
 */
function insertEvidence(data) {
  const stmt = db.prepare(`
    INSERT INTO evidence (complaint_id, file_path, ai_analysis_json)
    VALUES (?, ?, ?)
  `);
  const aiAnalysis = typeof data.ai_analysis_json === 'string'
    ? data.ai_analysis_json
    : JSON.stringify(data.ai_analysis_json || {});

  const result = stmt.run(data.complaint_id, data.file_path, aiAnalysis);
  const evidenceId = result.lastInsertRowid;
  const evidenceStmt = db.prepare('SELECT * FROM evidence WHERE id = ?');
  const evidence = evidenceStmt.all(evidenceId);
  return evidence.length > 0 ? evidence[0] : null;
}

/**
 * Get evidence for a complaint
 * @param {number} complaintId - Complaint ID
 * @returns {Array} Array of evidence objects
 */
function getEvidenceForComplaint(complaintId) {
  const stmt = db.prepare(`
    SELECT * FROM evidence
    WHERE complaint_id = ?
    ORDER BY created_at DESC
  `);
  return stmt.all(complaintId);
}

/**
 * Get status history for a complaint
 * @param {number} complaintId - Complaint ID
 * @returns {Array} Array of status history entries
 */
function getStatusHistory(complaintId) {
  const stmt = db.prepare(`
    SELECT * FROM status_history
    WHERE complaint_id = ?
    ORDER BY created_at ASC
  `);
  return stmt.all(complaintId);
}

/**
 * Get all wards
 * @returns {Array} Array of ward objects
 */
function getAllWards() {
  const stmt = db.prepare('SELECT * FROM wards ORDER BY name');
  return stmt.all();
}

/**
 * Get all authorities for a specific ward
 * @param {number} wardId - Ward ID
 * @returns {Array} Array of authority objects
 */
function getAuthoritiesForWard(wardId) {
  const stmt = db.prepare(`
    SELECT * FROM authorities
    WHERE ward_id = ?
    ORDER BY name
  `);
  return stmt.all(wardId);
}

/**
 * Hash a password using scrypt (Node's built-in crypto)
 * @param {string} plainPassword - Plain text password
 * @returns {string} Hashed password with salt
 */
function hashPassword(plainPassword) {
  // Use a random salt
  const salt = crypto.randomBytes(16).toString('hex');
  // Use scrypt for hashing (async, but we'll use scryptSync for simplicity in a hackathon)
  const hash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  // Return salt + hash combined
  return `${salt}:${hash}`;
}

/**
 * Verify a password against its hash
 * @param {string} plainPassword - Plain text password to check
 * @param {string} passwordHash - Hash from database (salt:hash format)
 * @returns {boolean} Whether password matches
 */
function verifyPassword(plainPassword, passwordHash) {
  try {
    const [salt, hash] = passwordHash.split(':');
    const checkHash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
    return checkHash === hash;
  } catch (error) {
    console.error('Password verification error:', error);
    return false;
  }
}

/**
 * Create a new user
 * @param {Object} data - User data (name, email, password, role, ward_id)
 * @returns {Object} Created user (without password_hash)
 */
function createUser(data) {
  const stmt = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, ward_id)
    VALUES (?, ?, ?, ?, ?)
  `);

  const passwordHash = hashPassword(data.password);
  const result = stmt.run(
    data.name,
    data.email,
    passwordHash,
    data.role || 'citizen',
    data.ward_id || null
  );

  // Return user without password hash
  const userId = result.lastInsertRowid;
  const userStmt = db.prepare('SELECT id, name, email, role, ward_id, created_at FROM users WHERE id = ?');
  const users = userStmt.all(userId);
  return users.length > 0 ? users[0] : null;
}

/**
 * Get user by email
 * @param {string} email - Email address
 * @returns {Object} User object
 */
function getUserByEmail(email) {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
  const results = stmt.all(email);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get user by ID
 * @param {number} userId - User ID
 * @returns {Object} User object (without password_hash)
 */
function getUserById(userId) {
  const stmt = db.prepare('SELECT id, name, email, role, ward_id, created_at FROM users WHERE id = ?');
  const results = stmt.all(userId);
  return results.length > 0 ? results[0] : null;
}

/**
 * Insert a new emergency alert
 * @param {Object} data - Emergency data (emergency_type, description, latitude, longitude, user_id)
 * @returns {Object} Inserted emergency with ID
 */
function insertEmergency(data) {
  const stmt = db.prepare(`
    INSERT INTO emergencies (
      ticket_id, emergency_type, description, latitude, longitude, user_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.ticket_id,
    data.emergency_type,
    data.description || null,
    data.latitude || null,
    data.longitude || null,
    data.user_id,
    'URGENT'
  );

  const emergencyId = result.lastInsertRowid;
  return getEmergencyById(emergencyId);
}

/**
 * Get emergency by ID
 * @param {number} id - Emergency ID
 * @returns {Object} Emergency object
 */
function getEmergencyById(id) {
  const stmt = db.prepare(`
    SELECT * FROM emergencies WHERE id = ?
  `);
  const results = stmt.all(id);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get all emergencies for a specific user
 * @param {number} userId - User ID
 * @returns {Array} Array of emergency objects
 */
function getEmergenciesByUserId(userId) {
  const stmt = db.prepare(`
    SELECT * FROM emergencies
    WHERE user_id = ?
    ORDER BY created_at DESC
  `);
  return stmt.all(userId);
}

/**
 * Get all emergencies
 * @returns {Array} Array of emergency objects
 */
function getAllEmergencies() {
  const stmt = db.prepare(`
    SELECT * FROM emergencies
    ORDER BY created_at DESC
  `);
  return stmt.all();
}

/**
 * Update emergency status
 * @param {number} id - Emergency ID
 * @param {string} status - New status
 * @returns {Object} Updated emergency
 */
function updateEmergencyStatus(id, status) {
  const stmt = db.prepare(`
    UPDATE emergencies
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  stmt.run(status, id);
  return getEmergencyById(id);
}


/**
 * Seed initial admin user
 */
function seedAdminUser() {
  try {
    createUser({
      name: 'Admin',
      email: 'admin@nagarseva.gov',
      password: 'admin123',
      role: 'admin',
      ward_id: null
    });
    console.log('✓ Admin user seeded: admin@nagarseva.gov / admin123');
  } catch (error) {
    // User might already exist
    console.log('Admin user already exists or error creating it');
  }
}

/**
 * Close the database connection (call on process exit)
 */
function closeDatabase() {
  db.close();
}


// Initialize on module load
initializeDatabase();

// Export all functions
export {
  db,
  initializeDatabase,
  insertComplaint,
  getComplaintById,
  getComplaintByTicketId,
  getAllComplaints,
  updateComplaintStatus,
  insertWard,
  insertAuthority,
  getAuthorityForIssueType,
  insertEvidence,
  getEvidenceForComplaint,
  getStatusHistory,
  getAllWards,
  getAuthoritiesForWard,
  hashPassword,
  verifyPassword,
  createUser,
  getUserByEmail,
  getUserById,
  insertEmergency,
  getEmergencyById,
  getEmergenciesByUserId,
  getAllEmergencies,
  updateEmergencyStatus,
  seedSampleComplaints,
  seedSampleCitizen,
  seedSampleEmergencies,
  closeDatabase
};

