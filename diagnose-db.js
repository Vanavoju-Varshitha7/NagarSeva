#!/usr/bin/env node

/**
 * Database Diagnostic Script
 * Run this to check if seed data exists in the database
 * Usage: node diagnose-db.js
 */

import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'nagarseva.db');

console.log('🔍 DATABASE DIAGNOSTIC REPORT\n');
console.log(`📁 Database path: ${dbPath}\n`);

try {
  const db = new DatabaseSync(dbPath);
  
  // Check if database exists and has tables
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
  `).all();
  
  console.log('📊 TABLES IN DATABASE:');
  if (tables.length === 0) {
    console.log('   ❌ No tables found! Database may be corrupted.\n');
  } else {
    tables.forEach(t => console.log(`   ✅ ${t.name}`));
    console.log();
  }
  
  // Count data in each table
  console.log('📈 DATA COUNTS BY TABLE:\n');
  
  const wardCount = db.prepare('SELECT COUNT(*) as count FROM wards').all()[0]?.count || 0;
  console.log(`   Wards: ${wardCount}`);
  
  const authorityCount = db.prepare('SELECT COUNT(*) as count FROM authorities').all()[0]?.count || 0;
  console.log(`   Authorities: ${authorityCount}`);
  
  const complaintCount = db.prepare('SELECT COUNT(*) as count FROM complaints').all()[0]?.count || 0;
  console.log(`   ⚠️  Complaints: ${complaintCount} (should be ~14)`);
  
  const emergencyCount = db.prepare('SELECT COUNT(*) as count FROM emergencies').all()[0]?.count || 0;
  console.log(`   Emergencies: ${emergencyCount} (should be ~3)`);
  
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').all()[0]?.count || 0;
  console.log(`   Users: ${userCount} (should be 2: admin + citizen)\n`);
  
  // List sample complaints
  if (complaintCount > 0) {
    console.log('📋 SAMPLE COMPLAINTS:\n');
    const complaints = db.prepare(`
      SELECT ticket_id, issue_type, severity, status, ward_id, created_at 
      FROM complaints 
      ORDER BY created_at DESC 
      LIMIT 5
    `).all();
    
    complaints.forEach(c => {
      console.log(`   • ${c.ticket_id}`);
      console.log(`     Type: ${c.issue_type}, Severity: ${c.severity}, Status: ${c.status}`);
      console.log(`     Ward ID: ${c.ward_id}, Created: ${c.created_at}`);
    });
    console.log();
  } else {
    console.log('❌ NO COMPLAINTS FOUND IN DATABASE!\n');
  }
  
  // List sample emergencies
  if (emergencyCount > 0) {
    console.log('🚨 SAMPLE EMERGENCIES:\n');
    const emergencies = db.prepare(`
      SELECT ticket_id, emergency_type, status, user_id, created_at 
      FROM emergencies 
      ORDER BY created_at DESC
    `).all();
    
    emergencies.forEach(e => {
      console.log(`   • ${e.ticket_id}`);
      console.log(`     Type: ${e.emergency_type}, Status: ${e.status}`);
      console.log(`     User ID: ${e.user_id}, Created: ${e.created_at}`);
    });
    console.log();
  } else {
    console.log('❌ NO EMERGENCIES FOUND IN DATABASE!\n');
  }
  
  // List users
  if (userCount > 0) {
    console.log('👥 USERS:\n');
    const users = db.prepare(`
      SELECT id, name, email, role 
      FROM users 
      ORDER BY id
    `).all();
    
    users.forEach(u => {
      console.log(`   • ${u.email}`);
      console.log(`     Name: ${u.name}, Role: ${u.role}`);
    });
    console.log();
  }
  
  // DIAGNOSIS
  console.log('🔧 DIAGNOSIS:\n');
  
  if (complaintCount === 0) {
    console.log('❌ PROBLEM: No complaints in database!');
    console.log('   Possible causes:');
    console.log('   1. seedSampleComplaints() never ran');
    console.log('   2. seedSampleComplaints() ran but silently failed');
    console.log('   3. Database was empty when seeding ran, but seeding check prevented it');
    console.log('   4. Wards or authorities don\'t exist (required for complaints)\n');
    console.log('   SOLUTION:');
    console.log('   1. Delete the database: rm nagarseva.db');
    console.log('   2. Restart the server: npm start');
    console.log('   3. Check the console for seed messages');
  } else if (complaintCount >= 14) {
    console.log('✅ SUCCESS: Sample data is in database!');
    console.log(`   Found ${complaintCount} complaints as expected`);
    console.log(`   Found ${emergencyCount} emergencies as expected`);
    console.log('   Admin dashboard should now show data.');
    console.log('   If still showing "Error loading complaints", check:');
    console.log('   1. Browser console for JavaScript errors');
    console.log('   2. Server console for API errors');
    console.log('   3. Network tab in DevTools to see API response\n');
  } else {
    console.log(`⚠️  PARTIAL: Found ${complaintCount} complaints (expected 14)`);
    console.log('   Seeding may have been interrupted or partially failed');
    console.log('   Consider deleting and re-seeding the database\n');
  }
  
  db.close();
  
} catch (error) {
  console.error('❌ ERROR:', error.message);
  console.error('   Cannot connect to database.');
  console.error('   Make sure the database file exists and server.js has imported db.js\n');
}

console.log('📝 NEXT STEPS:');
console.log('   1. Check the console output above');
console.log('   2. If complaints = 0, follow SOLUTION steps');
console.log('   3. If complaints > 0, check browser console for fetch errors');
console.log('   4. Run: npm start');
console.log('   5. Open: http://localhost:3000');
console.log('   6. Login: admin@example.com / admin123\n');
