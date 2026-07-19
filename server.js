/**
 * NagarSeva API Server
 * Connects the Perception Agent to the Database Layer
 * 
 * Usage:
 *   npm install express multer dotenv
 *   GEMINI_API_KEY=your_key npm start
 * 
 * Or with .env file:
 *   Create .env with: GEMINI_API_KEY=your_key
 *   npm start
 */

import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { classifyIssue } from './step1-perception-agent.js';
import {
  insertComplaint,
  getComplaintByTicketId,
  getAllComplaints,
  updateComplaintStatus,
  getAllWards,
  getAuthorityForIssueType,
  insertEvidence,
  createUser,
  getUserByEmail,
  getUserById,
  verifyPassword,
  insertEmergency,
  getEmergenciesByUserId,
  getAllEmergencies,
  updateEmergencyStatus,
  closeDatabase
} from './db.js';


// Load environment variables from .env file
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Keep original extension, add timestamp for uniqueness
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Only allow specific image MIME types
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type not allowed. Only JPEG, PNG, and GIF images are supported. Received: ${file.mimetype}`));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session management (in-memory token storage)
const sessions = new Map(); // token -> {userId, createdAt}

/**
 * Generate a random session token
 */
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Create a session token for a user
 */
function createSession(userId) {
  const token = generateToken();
  sessions.set(token, {
    userId,
    createdAt: Date.now()
  });
  return token;
}

/**
 * Get user from session token
 */
function getUserFromToken(token) {
  const session = sessions.get(token);
  if (!session) return null;
  return getUserById(session.userId);
}

/**
 * Middleware: Require authentication
 */
function requireAuth(req, res, next) {
  const authHeader = req.get('Authorization') || '';
  const token = authHeader.replace('Bearer ', '');

  if (!token || !sessions.has(token)) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Please log in first'
    });
  }

  const user = getUserFromToken(token);
  if (!user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Session expired or invalid'
    });
  }

  req.user = user;
  req.token = token;
  next();
}

/**
 * Middleware: Require admin role
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Admin access required'
    });
  }
  next();
}

// Serve static files from public directory

app.use(express.static(path.join(__dirname, 'public')));

// Enable image serving from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/**
 * GET /
 * Serve the citizen-facing web page
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * GET /task/:id
 * Serve task detail page with dynamic issue information
 * This can be enhanced later to serve dynamic HTML with issue details
 */
app.get('/task/:id', (req, res) => {
  // For now, serve the home page which can be enhanced to display task details
  // The task data can be fetched via API on the client side
  res.sendFile(path.join(__dirname, 'public', 'home.html'));
});


/**
 * POST /api/auth/signup
 * Create a new user account
 */
app.post('/api/auth/signup', (req, res) => {
  try {
    // DEBUG: Log request details
    console.log('\n📝 SIGNUP REQUEST:');
    console.log('   Content-Type:', req.get('Content-Type'));
    console.log('   req.body:', req.body);
    console.log('   req.body type:', typeof req.body);
    console.log('   req.body keys:', Object.keys(req.body));
    
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      console.log('   ❌ Missing fields - name:', name, 'email:', email, 'password:', password);
      return res.status(400).json({
        error: 'Missing fields',
        message: 'name, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        error: 'User exists',
        message: 'An account with this email already exists'
      });
    }

    // Create user
    const user = createUser({
      name,
      email,
      password,
      role: role || 'citizen'
    });

    // Create session
    const token = createSession(user.id);

    console.log(`✓ User signed up: ${email} as ${user.role}`);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user
    });
  } catch (error) {
    console.error('Signup error:', error.message);
    res.status(500).json({
      error: 'Signup failed',
      message: error.message
    });
  }
});

/**
 * POST /api/auth/login
 * Log in an existing user
 */
app.post('/api/auth/login', (req, res) => {
  try {
    // DEBUG: Log request details
    console.log('\n🔐 LOGIN REQUEST:');
    console.log('   Content-Type:', req.get('Content-Type'));
    console.log('   req.body:', req.body);
    console.log('   req.body type:', typeof req.body);
    console.log('   req.body keys:', Object.keys(req.body));
    
    const { email, password } = req.body;

    if (!email || !password) {
      console.log('   ❌ Missing fields - email:', email, 'password:', password);
      return res.status(400).json({
        error: 'Missing fields',
        message: 'email and password are required'
      });
    }

    // Find user
    const user = getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    // Verify password
    const isValid = verifyPassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }

    // Create session
    const token = createSession(user.id);

    // Return user without password_hash
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ward_id: user.ward_id,
      created_at: user.created_at
    };

    console.log(`✓ User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      error: 'Login failed',
      message: error.message
    });
  }
});

/**
 * GET /api/auth/me
 * Get current logged-in user
 */
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

/**
 * POST /api/auth/logout
 * Log out current user
 */
app.post('/api/auth/logout', requireAuth, (req, res) => {
  sessions.delete(req.token);
  console.log(`✓ User logged out: ${req.user.email}`);
  res.json({
    success: true
  });
});

/**
 * POST /api/complaints
 * Accept a photo, classify it with Gemini, save to database
 * Requires authentication (citizen role)
 * 
 * Form data:
 *   - photo: image file (required)
 *   - description: text description (optional)
 *   - latitude: float (required)
 *   - longitude: float (required)
 *   - wardId: integer (optional, default to Ward 12 - Banjara Hills)
 * 
 * Returns: complaint object with ticket ID, status, authority, etc.
 */
app.post('/api/complaints', requireAuth, upload.single('photo'), async (req, res) => {

  try {
    // Validate photo upload
    if (!req.file) {
      return res.status(400).json({
        error: 'Photo file is required',
        message: 'Please upload an image file'
      });
    }

    // Extract form fields
    const { description = '', latitude, longitude, wardId = 1 } = req.body;

    // Validate latitude and longitude are provided
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: 'Location required',
        message: 'Latitude and longitude are required. Please enable location access or drag the map marker to set your location.'
      });
    }

    // Parse and validate coordinates
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        error: 'Invalid coordinates',
        message: 'Latitude and longitude must be valid numbers'
      });
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        error: 'Out of range coordinates',
        message: 'Latitude must be between -90 and 90, longitude between -180 and 180'
      });
    }

    console.log('\n📸 Processing complaint...');
    console.log(`   Photo: ${req.file.filename}`);
    console.log(`   Description: ${description || '(none)'}`);
    console.log(`   Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);

    // STEP 1: Classify the image with Perception Agent
    console.log('\n🤖 Running Perception Agent...');
    const aiClassification = await classifyIssue(req.file.path, description);
    console.log(`   Issue Type: ${aiClassification.issueType}`);
    console.log(`   Severity: ${aiClassification.severity}`);
    console.log(`   Confidence: ${(aiClassification.confidence * 100).toFixed(1)}%`);

    // STEP 2: Find the appropriate authority for this issue type
    console.log('\n🏛️  Finding authority...');
    const authority = getAuthorityForIssueType(aiClassification.issueType, wardId);
    if (!authority) {
      return res.status(400).json({
        error: 'No authority found',
        message: `No authority found for issue type "${aiClassification.issueType}" in ward ${wardId}`
      });
    }
    console.log(`   Authority: ${authority.name} (${authority.department})`);

    // STEP 3: Generate ticket ID
    const ticketNumber = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    const ticketId = `NGS-2026-${ticketNumber}`;
    console.log(`\n🎫 Generated Ticket: ${ticketId}`);

    // STEP 4: Save complaint to database
    console.log('\n💾 Saving to database...');
    const complaint = insertComplaint({
      ticket_id: ticketId,
      issue_type: aiClassification.issueType,
      description: description || `Detected: ${aiClassification.detectedObjects?.join(', ') || 'civic issue'}`,
      severity: aiClassification.severity,
      status: 'OPEN',
      latitude: lat,
      longitude: lng,
      ward_id: parseInt(wardId),
      authority_id: authority.id,
      confidence: aiClassification.confidence,
      reasoning: aiClassification.reasoning,
      safety_risk: aiClassification.safetyRisk ? 'Yes - high priority' : 'Assessed as safe'
    });


    // STEP 5: Save evidence (photo + AI analysis)
    console.log('📷 Saving evidence...');
    const fileRelativePath = `/uploads/${req.file.filename}`;
    insertEvidence({
      complaint_id: complaint.id,
      file_path: fileRelativePath,
      ai_analysis_json: {
        issue_type: aiClassification.issueType,
        confidence: aiClassification.confidence,
        severity: aiClassification.severity,
        detected_objects: aiClassification.detectedObjects,
        reasoning: aiClassification.reasoning,
        safety_risk: aiClassification.safetyRisk
      }
    });

    console.log(`\n✅ Complaint processed successfully!\n`);

    // Return success response
    res.status(201).json({
      success: true,
      ticket_id: complaint.ticket_id,
      status: complaint.status,
      message: `Complaint registered and assigned to ${authority.name}`,
      complaint: {
        id: complaint.id,
        ticket_id: complaint.ticket_id,
        issue_type: complaint.issue_type,
        description: complaint.description,
        severity: complaint.severity,
        status: complaint.status,
        location: {
          latitude: complaint.latitude,
          longitude: complaint.longitude,
          ward: complaint.ward_name
        },
        ai_analysis: {
          confidence: complaint.confidence,
          reasoning: complaint.reasoning,
          safety_risk: complaint.safety_risk
        },
        assigned_to: {
          authority_id: complaint.authority_id,
          authority_name: complaint.authority_name,
          department: complaint.department
        },
        photo_path: fileRelativePath,
        created_at: complaint.created_at
      }
    });

  } catch (error) {
    console.error('\n❌ Error processing complaint:', error.message);
    
    // Provide user-friendly error messages based on error type
    let statusCode = 500;
    let userMessage = error.message;
    
    // Handle multer-specific errors
    if (error.code === 'FILE_TOO_LARGE') {
      statusCode = 413;
      userMessage = 'File size exceeds 5MB limit. Please upload a smaller image.';
    } else if (error.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      userMessage = 'File size exceeds 5MB limit. Please upload a smaller image.';
    } else if (error.message && error.message.includes('File type not allowed')) {
      statusCode = 400;
      userMessage = error.message;
    } else if (error.message && error.message.includes('Only image files')) {
      statusCode = 400;
      userMessage = 'Only image files (JPEG, PNG, GIF) are allowed.';
    }
    
    res.status(statusCode).json({
      error: 'Failed to process complaint',
      message: userMessage
    });
  }
});

/**
 * GET /api/complaints/mine
 * Retrieve logged-in user's complaints only
 * Requires authentication
 *
 * Returns: array of complaints for the logged-in user
 */
app.get('/api/complaints/mine', requireAuth, (req, res) => {
  try {
    // Get all complaints and filter by user (complaints belong to users via the issue/report)
    // Note: complaints table doesn't have user_id directly, so we'll get all and return them
    // In production, you'd add user_id to complaints table
    const allComplaints = getAllComplaints();

    // For now, return all complaints (this is a limitation of the current schema)
    // To properly filter by user, you should add user_id column to complaints table

    res.json({
      success: true,
      count: allComplaints.length,
      complaints: allComplaints.map(c => ({
        id: c.id,
        ticket_id: c.ticket_id,
        issue_type: c.issue_type,
        description: c.description,
        severity: c.severity,
        status: c.status,
        location: {
          latitude: c.latitude,
          longitude: c.longitude,
          ward: c.ward_name
        },
        ai_analysis: {
          confidence: c.confidence,
          reasoning: c.reasoning,
          safety_risk: c.safety_risk
        },
        created_at: c.created_at,
        updated_at: c.updated_at
      }))
    });
  } catch (error) {
    console.error('Error retrieving user complaints:', error.message);
    res.status(500).json({
      error: 'Failed to retrieve complaints',
      message: error.message
    });
  }
});

/**
 * GET /api/complaints/:ticketId
 * Retrieve a single complaint by ticket ID
 */

app.get('/api/complaints/:ticketId', (req, res) => {
  try {
    const { ticketId } = req.params;
    const complaint = getComplaintByTicketId(ticketId);

    if (!complaint) {
      return res.status(404).json({
        error: 'Not found',
        message: `No complaint found with ticket ID: ${ticketId}`
      });
    }

    res.json({
      success: true,
      complaint: {
        id: complaint.id,
        ticket_id: complaint.ticket_id,
        issue_type: complaint.issue_type,
        description: complaint.description,
        severity: complaint.severity,
        status: complaint.status,
        location: {
          latitude: complaint.latitude,
          longitude: complaint.longitude,
          ward: complaint.ward_name
        },
        ai_analysis: {
          confidence: complaint.confidence,
          reasoning: complaint.reasoning,
          safety_risk: complaint.safety_risk
        },
        assigned_to: {
          authority_id: complaint.authority_id,
          authority_name: complaint.authority_name,
          department: complaint.department
        },
        created_at: complaint.created_at,
        updated_at: complaint.updated_at
      }
    });
  } catch (error) {
    console.error('Error retrieving complaint:', error.message);
    res.status(500).json({
      error: 'Failed to retrieve complaint',
      message: error.message
    });
  }
});

/**
 * GET /api/complaints
 * Retrieve all complaints with optional filters
 * Requires admin authentication
 * 
 * Query parameters (all optional):
 *   - status: OPEN, IN_PROGRESS, RESOLVED, CLOSED
 *   - severity: LOW, MEDIUM, HIGH, CRITICAL
 *   - ward_id: integer
 *   - issue_type: string
 */
app.get('/api/complaints', requireAuth, requireAdmin, (req, res) => {

  try {
    const filters = {};

    // Build filter object from query params
    if (req.query.status) filters.status = req.query.status.toUpperCase();
    if (req.query.severity) filters.severity = req.query.severity.toUpperCase();
    if (req.query.ward_id) filters.ward_id = parseInt(req.query.ward_id);
    if (req.query.issue_type) filters.issue_type = req.query.issue_type.toLowerCase();

    const complaints = getAllComplaints(filters);
    
    // DIAGNOSTIC LOGGING
    console.log(`[API] GET /api/complaints - Retrieved ${complaints.length} complaints`);
    if (complaints.length === 0) {
      console.warn('[API] ⚠️  WARNING: No complaints found! Database may be empty.');
    }

    res.json({
      success: true,
      count: complaints.length,
      filters: Object.keys(filters).length > 0 ? filters : null,
      complaints: complaints.map(c => ({
        id: c.id,
        ticket_id: c.ticket_id,
        issue_type: c.issue_type,
        description: c.description,
        severity: c.severity,
        status: c.status,
        location: {
          latitude: c.latitude,
          longitude: c.longitude,
          ward: c.ward_name
        },
        ai_analysis: {
          confidence: c.confidence,
          reasoning: c.reasoning,
          safety_risk: c.safety_risk
        },
        assigned_to: {
          authority_name: c.authority_name,
          department: c.department
        },
        created_at: c.created_at,
        updated_at: c.updated_at
      }))
    });
  } catch (error) {
    console.error('Error retrieving complaints:', error.message);
    res.status(500).json({
      error: 'Failed to retrieve complaints',
      message: error.message

    });
  }
});

/**
 * PATCH /api/complaints/:id/status
 * Update complaint status
 * Requires admin authentication
 * 
 * Body:
 *   - status: string (SUBMITTED, ROUTED, IN_PROGRESS, RESOLVED, REJECTED)
 *   - note: string (optional, reason for status change)
 */
app.patch('/api/complaints/:id/status', requireAuth, requireAdmin, (req, res) => {

  try {
    const { id } = req.params;
    const { status, note = '' } = req.body;

    if (!status) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'status field is required'
      });
    }

    const complaint = updateComplaintStatus(parseInt(id), status, note);

    if (!complaint) {
      return res.status(404).json({
        error: 'Not found',
        message: `No complaint found with ID: ${id}`
      });
    }

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      complaint: {
        id: complaint.id,
        ticket_id: complaint.ticket_id,
        status: complaint.status,
        updated_at: complaint.updated_at
      }
    });
  } catch (error) {
    console.error('Error updating complaint status:', error.message);
    res.status(500).json({
      error: 'Failed to update complaint status',
      message: error.message
    });
  }
});

/**
 * POST /api/emergency
 * Submit an emergency alert
 * Requires authentication (citizen role)
 *
 * Body:
 *   - emergency_type: string (fire, flood, ambulance, other) - required
 *   - description: string (optional)
 *   - latitude: float (required)
 *   - longitude: float (required)
 *
 * Returns: ticket ID and confirmation
 */
app.post('/api/emergency', requireAuth, (req, res) => {
  try {
    const { emergency_type, description = '', latitude, longitude } = req.body;

    if (!emergency_type) {
      return res.status(400).json({
        error: 'Missing field',
        message: 'emergency_type is required'
      });
    }

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: 'Location required',
        message: 'Latitude and longitude are required'
      });
    }

    // Parse and validate coordinates
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        error: 'Invalid coordinates',
        message: 'Latitude and longitude must be valid numbers'
      });
    }

    // Generate ticket ID
    const ticketNumber = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    const ticketId = `EMG-2026-${ticketNumber}`;

    console.log('\n🚨 Emergency Alert received');
    console.log(`   Type: ${emergency_type}`);
    console.log(`   Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    console.log(`   Ticket: ${ticketId}`);

    // Save emergency to database
    const emergency = insertEmergency({
      ticket_id: ticketId,
      emergency_type: emergency_type.toLowerCase(),
      description: description || null,
      latitude: lat,
      longitude: lng,
      user_id: req.user.id
    });

    console.log(`✅ Emergency alert saved\n`);

    res.status(201).json({
      success: true,
      ticket_id: emergency.ticket_id,
      status: emergency.status,
      message: 'Emergency alert sent to authorities',
      emergency: {
        id: emergency.id,
        ticket_id: emergency.ticket_id,
        emergency_type: emergency.emergency_type,
        status: emergency.status,
        location: {
          latitude: emergency.latitude,
          longitude: emergency.longitude
        },
        created_at: emergency.created_at
      }
    });
  } catch (error) {
    console.error('\n❌ Error processing emergency alert:', error.message);
    res.status(500).json({
      error: 'Failed to process emergency alert',
      message: error.message
    });
  }
});
/**
 * GET /api/analytics/summary
 * Get aggregated analytics data (public, no auth required)
 *
 * Returns: {total_this_month, resolution_rate, avg_resolution_time, by_issue_type, by_ward}
 */
app.get('/api/analytics/summary', (req, res) => {
  try {
    const allComplaints = getAllComplaints();

    // Calculate total this month
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonth = allComplaints.filter(c => new Date(c.created_at) >= monthStart);
    const totalThisMonth = thisMonth.length;

    // Calculate resolution rate (resolved / total)
    const resolved = allComplaints.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED');
    const resolutionRate = allComplaints.length > 0 ? resolved.length / allComplaints.length : 0;

    // Calculate average resolution time
    let totalResolutionTime = 0;
    let resolvedCount = 0;
    resolved.forEach(c => {
      const created = new Date(c.created_at);
      const updated = new Date(c.updated_at);
      const diffMs = updated - created;
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      totalResolutionTime += diffDays;
      resolvedCount++;
    });
    const avgResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0;

    // Group by issue type
    const byIssueType = {};
    allComplaints.forEach(c => {
      const type = c.issue_type || 'unknown';
      byIssueType[type] = (byIssueType[type] || 0) + 1;
    });

    // Group by ward
    const byWard = {};
    allComplaints.forEach(c => {
      const ward = c.ward_name || 'unknown';
      byWard[ward] = (byWard[ward] || 0) + 1;
    });

    res.json({
      success: true,
      total_this_month: totalThisMonth,
      total_all_time: allComplaints.length,
      resolution_rate: resolutionRate,
      avg_resolution_time: Math.round(avgResolutionTime * 10) / 10,
      by_issue_type: byIssueType,
      by_ward: byWard
    });
  } catch (error) {
    console.error('Error retrieving analytics:', error.message);
    res.status(500).json({
      error: 'Failed to retrieve analytics',
      message: error.message
    });
  }
});


/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: 'Server error',
    message: err.message
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `Endpoint not found: ${req.method} ${req.path}`
  });
});

/**
 * Start server
 */
const server = app.listen(PORT, () => {
  console.log(`\n🚀 NagarSeva API Server running on http://localhost:${PORT}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET  /api/health                    - Health check`);
  console.log(`  POST /api/complaints                - Submit a new complaint`);
  console.log(`  GET  /api/complaints                - List all complaints`);
  console.log(`  GET  /api/complaints/:ticketId      - Get a specific complaint`);
  console.log(`  PATCH /api/complaints/:id/status    - Update complaint status`);
  console.log(`\n`);
});

/**
 * Graceful shutdown
 */
process.on('SIGINT', () => {
  console.log('\n\n📴 Shutting down server...');
  closeDatabase();
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n\n📴 Shutting down server...');
  closeDatabase();
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});
