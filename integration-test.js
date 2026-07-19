#!/usr/bin/env node

/**
 * Comprehensive Integration Test for NagarSeva
 * Tests: Authentication, Admin Dashboard, Citizen Complaint Flow
 * 
 * Usage: node integration-test.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const TEST_ADMIN_EMAIL = 'admin@nagarseva.gov';
const TEST_ADMIN_PASSWORD = 'admin123';
const TEST_CITIZEN_EMAIL = `citizen-${Date.now()}@test.com`;
const TEST_CITIZEN_PASSWORD = 'testpass123';

// Test state
let adminToken = null;
let adminUser = null;
let citizenToken = null;
let citizenUser = null;
let complaintTicketId = null;
let complaintId = null;

// ============================================================================
// TEST UTILITIES
// ============================================================================

function log(title, message) {
  console.log(`\n${title}`);
  console.log('─'.repeat(60));
  console.log(message);
}

function success(message) {
  console.log(`✓ ${message}`);
}

function error(message) {
  console.log(`✗ ${message}`);
}

function jsonRequest(method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + urlPath);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ============================================================================
// TESTS
// ============================================================================

async function testAdminLogin() {
  log('TEST 1: Admin Login', 'Testing pre-seeded admin@nagarseva.gov credentials...');
  
  try {
    const response = await jsonRequest('POST', '/api/auth/login', {
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASSWORD
    });

    if (response.status !== 200) {
      error(`Login failed: ${response.status} - ${JSON.stringify(response.data)}`);
      return false;
    }

    if (!response.data.token) {
      error('No token returned from login');
      return false;
    }

    adminToken = response.data.token;
    adminUser = response.data.user;

    success(`Admin logged in: ${adminUser.email}, Role: ${adminUser.role}`);
    success(`Token received (length: ${adminToken.length})`);
    return true;
  } catch (err) {
    error(`Login request failed: ${err.message}`);
    return false;
  }
}

async function testGetComplaints() {
  log('TEST 2: Get All Complaints (Admin Only)', 'Verifying admin can access /api/complaints...');
  
  try {
    const response = await jsonRequest('GET', '/api/complaints', null, {
      'Authorization': `Bearer ${adminToken}`
    });

    if (response.status === 403) {
      error('Admin middleware not working - got 403 Forbidden');
      return false;
    }

    if (response.status !== 200) {
      error(`Failed: ${response.status} - ${JSON.stringify(response.data)}`);
      return false;
    }

    success(`Retrieved complaints list`);
    success(`Total complaints: ${response.data.count || 0}`);
    return true;
  } catch (err) {
    error(`Request failed: ${err.message}`);
    return false;
  }
}

async function testCitizenSignup() {
  log('TEST 3: Citizen Signup', `Creating citizen account: ${TEST_CITIZEN_EMAIL}...`);
  
  try {
    const response = await jsonRequest('POST', '/api/auth/signup', {
      name: 'Test Citizen',
      email: TEST_CITIZEN_EMAIL,
      password: TEST_CITIZEN_PASSWORD,
      role: 'citizen'
    });

    if (response.status !== 201) {
      error(`Signup failed: ${response.status} - ${JSON.stringify(response.data)}`);
      return false;
    }

    if (!response.data.token) {
      error('No token returned from signup');
      return false;
    }

    citizenToken = response.data.token;
    citizenUser = response.data.user;

    success(`Citizen signed up: ${citizenUser.email}, Role: ${citizenUser.role}`);
    success(`Token received (length: ${citizenToken.length})`);
    return true;
  } catch (err) {
    error(`Signup request failed: ${err.message}`);
    return false;
  }
}

async function testCitizenCannotAccessComplaints() {
  log('TEST 4: Citizen Access Control', 'Verifying citizen cannot access /api/complaints...');
  
  try {
    const response = await jsonRequest('GET', '/api/complaints', null, {
      'Authorization': `Bearer ${citizenToken}`
    });

    if (response.status !== 403) {
      error(`Expected 403 Forbidden, got ${response.status}`);
      return false;
    }

    if (response.data.message !== 'Admin access required') {
      error(`Wrong error message: ${response.data.message}`);
      return false;
    }

    success('Citizen correctly blocked from admin endpoints (403 Forbidden)');
    return true;
  } catch (err) {
    error(`Request failed: ${err.message}`);
    return false;
  }
}

async function testGetCurrentUser() {
  log('TEST 5: Get Current User (/api/auth/me)', 'Testing auth token validation...');
  
  try {
    const response = await jsonRequest('GET', '/api/auth/me', null, {
      'Authorization': `Bearer ${adminToken}`
    });

    if (response.status !== 200) {
      error(`Failed: ${response.status} - ${JSON.stringify(response.data)}`);
      return false;
    }

    success(`Auth token valid for user: ${response.data.user.email}`);
    success(`User role: ${response.data.user.role}`);
    return true;
  } catch (err) {
    error(`Request failed: ${err.message}`);
    return false;
  }
}

async function testLogout() {
  log('TEST 6: Logout', 'Testing token invalidation on logout...');
  
  try {
    const response = await jsonRequest('POST', '/api/auth/logout', null, {
      'Authorization': `Bearer ${citizenToken}`
    });

    if (response.status !== 200) {
      error(`Logout failed: ${response.status}`);
      return false;
    }

    success('Citizen logged out successfully');

    // Try to use the token - should fail
    const meResponse = await jsonRequest('GET', '/api/auth/me', null, {
      'Authorization': `Bearer ${citizenToken}`
    });

    if (meResponse.status !== 401) {
      error(`Token should be invalid after logout, but got ${meResponse.status}`);
      return false;
    }

    success('Token correctly invalidated after logout');
    return true;
  } catch (err) {
    error(`Request failed: ${err.message}`);
    return false;
  }
}

// ============================================================================
// SUMMARY
// ============================================================================

async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 NagarSeva Integration Test Suite');
  console.log('='.repeat(60));

  const tests = [
    { name: 'Admin Login', fn: testAdminLogin, required: true },
    { name: 'Get All Complaints', fn: testGetComplaints, required: true },
    { name: 'Citizen Signup', fn: testCitizenSignup, required: true },
    { name: 'Citizen Access Control', fn: testCitizenCannotAccessComplaints, required: true },
    { name: 'Get Current User', fn: testGetCurrentUser, required: true },
    { name: 'Logout', fn: testLogout, required: true }
  ];

  const results = [];

  for (const test of tests) {
    try {
      const passed = await test.fn();
      results.push({ name: test.name, passed, required: test.required });
    } catch (err) {
      console.error(`\n✗ ${test.name} threw error:`, err.message);
      results.push({ name: test.name, passed: false, required: test.required });
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));

  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const failed = results.filter(r => !r.passed && r.required);

  results.forEach(r => {
    const icon = r.passed ? '✓' : '✗';
    const status = r.passed ? 'PASS' : 'FAIL';
    console.log(`${icon} ${r.name.padEnd(30)} ${status}`);
  });

  console.log('='.repeat(60));
  console.log(`Total: ${passed}/${total} tests passed`);

  if (failed.length === 0) {
    console.log('\n✅ ALL TESTS PASSED - System is working correctly!\n');
    process.exit(0);
  } else {
    console.log(`\n❌ ${failed.length} REQUIRED TEST(S) FAILED\n`);
    process.exit(1);
  }
}

// Wait for server to be ready
async function waitForServer(timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const response = await jsonRequest('GET', '/api/health');
      if (response.status === 200) {
        success('Server is ready');
        return true;
      }
    } catch (err) {
      // Still waiting
    }
    await new Promise(r => setTimeout(r, 500));
  }
  error('Server did not respond within timeout');
  return false;
}

// Main entry
(async () => {
  console.log('\n⏳ Waiting for server to be ready...');
  const serverReady = await waitForServer();
  
  if (!serverReady) {
    error('Cannot connect to server at ' + BASE_URL);
    console.log('\nMake sure the server is running: npm start');
    process.exit(1);
  }

  await runAllTests();
})();
