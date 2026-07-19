# 🎉 API Layer — COMPLETE

Your Perception Agent is now connected to the Database via a full Express API server.

---

## 📦 What You Need to Do

### Step 1: Install Dependencies
```bash
npm install
```

This installs: `express`, `multer`, `dotenv`

### Step 2: Create `.env` File
```
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```

Get key from: https://aistudio.google.com/apikey

### Step 3: Start the Server
```bash
npm start
```

Server will run on: **http://localhost:3000**

---

## 🧪 Test with This Command

**Exact curl command to test POST /api/complaints:**

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole on main road" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867" \
  -F "wardId=1"
```

Or simpler (uses defaults):
```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

---

## 📋 Files Created/Updated

| File | Change | Purpose |
|------|--------|---------|
| **server.js** | NEW | Express API server (400+ lines) |
| **step1-perception-agent.js** | UPDATED | Now ES modules + exportable |
| **package.json** | UPDATED | Added express, multer, dotenv, scripts |
| **.env.example** | NEW | Template for env vars |

---

## 🚀 API Endpoints (5 Total)

```
GET  /api/health                    → Server health check
POST /api/complaints                → Submit complaint with photo
GET  /api/complaints                → List all complaints  
GET  /api/complaints/:ticketId      → Get one complaint
PATCH /api/complaints/:id/status    → Update status
```

---

## 💻 What the API Does

### POST /api/complaints (Main Endpoint)

**Accepts:**
- `photo` (file) — Required
- `description` (text) — Optional
- `latitude` (float) — Optional, default: 17.4065
- `longitude` (float) — Optional, default: 78.4772
- `wardId` (int) — Optional, default: 1

**Process:**
1. ✅ Receives photo file
2. ✅ Calls Perception Agent to classify with Gemini
3. ✅ Gets issue type, severity, confidence, reasoning, safety_risk
4. ✅ Calls `getAuthorityForIssueType()` to find right department
5. ✅ Generates ticket ID (NGS-2026-XXXXXX)
6. ✅ Saves to database with `insertComplaint()`
7. ✅ Saves evidence (photo + AI analysis) with `insertEvidence()`
8. ✅ Returns ticket_id to user

**Returns:**
```json
{
  "success": true,
  "ticket_id": "NGS-2026-425931",
  "status": "OPEN",
  "complaint": {
    "id": 1,
    "issue_type": "pothole",
    "severity": "HIGH",
    "confidence": 0.92,
    "reasoning": "Circular dark depression on road matching pothole profile",
    "safety_risk": "Yes - high priority",
    "assigned_to": {
      "authority_name": "Public Works Department",
      "department": "Public Works"
    }
  }
}
```

### GET /api/complaints

**Returns:** All complaints

**Filters:**
```bash
?status=OPEN
?severity=HIGH
?issue_type=pothole
?ward_id=1
# Combine: ?status=OPEN&severity=HIGH&issue_type=pothole
```

### GET /api/complaints/:ticketId

**Returns:** Single complaint by ticket ID

### PATCH /api/complaints/:id/status

**Updates:** Complaint status + records in history

**Body:**
```json
{
  "status": "IN_PROGRESS",
  "note": "Field team assigned"
}
```

---

## 🔗 Complete Data Flow

```
Citizen App (photo + description)
    ↓
Express Server receives POST /api/complaints
    ↓
Multer saves photo to /uploads folder
    ↓
Perception Agent (step1-perception-agent.js) classifies photo
    Calls: classifyIssue(photoPath, description)
    Returns: {issueType, severity, confidence, reasoning, safetyRisk}
    ↓
Server calls: getAuthorityForIssueType(issueType, wardId)
    Database finds matching authority
    ↓
Server generates ticket ID: NGS-2026-XXXXXX
    ↓
Server calls: insertComplaint({
      ticket_id, issue_type, severity, confidence, reasoning,
      safety_risk, latitude, longitude, ward_id, authority_id
    })
    Database stores complaint
    ↓
Server calls: insertEvidence({
      complaint_id, file_path, ai_analysis_json
    })
    Database stores photo reference + AI analysis
    ↓
Server returns JSON with ticket_id to client
    ↓
Client can now query GET /api/complaints/NGS-2026-XXXXXX
    ↓
Authority dashboard shows complaint and can update status
    ↓
Status updates trigger status_history recording
```

---

## 📊 Server Console Output

When you POST a complaint, you'll see:

```
📸 Processing complaint...
   Photo: photo-1784465574327.jpg
   Description: Large pothole on main road
   Location: 17.3850, 78.4867

🤖 Running Perception Agent...
   Issue Type: pothole
   Severity: HIGH
   Confidence: 92.0%

🏛️  Finding authority...
   Authority: Public Works Department (Public Works)

🎫 Generated Ticket: NGS-2026-425931

💾 Saving to database...
📷 Saving evidence...

✅ Complaint processed successfully!
```

---

## 🎯 Test Workflow

### Terminal 1: Start Server
```bash
npm start
```

Expected output:
```
🚀 NagarSeva API Server running on http://localhost:3000

Endpoints:
  GET  /api/health
  POST /api/complaints
  GET  /api/complaints
  GET  /api/complaints/:ticketId
  PATCH /api/complaints/:id/status
```

### Terminal 2: Run Tests

```bash
# 1. Health check
curl http://localhost:3000/api/health

# 2. Submit complaint
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"

# 3. Get all complaints
curl http://localhost:3000/api/complaints

# 4. Get specific complaint (use ticket_id from response)
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX

# 5. Update status
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'
```

---

## ✨ Features

✅ Multipart form data upload (photo + metadata)  
✅ AI classification via Gemini API  
✅ Authority assignment based on issue type  
✅ Unique ticket ID generation (NGS-2026-XXXXXX)  
✅ Database persistence  
✅ Evidence tracking (photos + AI analysis)  
✅ Status history recording  
✅ Query filtering (status, severity, ward, issue type)  
✅ Error handling & validation  
✅ Graceful shutdown  

---

## 🔍 Example Flow

**Submit:**
```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@pothole.jpg" \
  -F "description=Hole near bus stop"
```

**Response:**
```json
{
  "ticket_id": "NGS-2026-539284",
  "issue_type": "pothole",
  "severity": "HIGH",
  "assigned_to": "Public Works Department"
}
```

**Query later:**
```bash
curl http://localhost:3000/api/complaints/NGS-2026-539284
```

**Update:**
```bash
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"RESOLVED","note":"Filled"}'
```

---

## 🛠️ Troubleshooting

| Error | Solution |
|-------|----------|
| "GEMINI_API_KEY not found" | Create .env with your key |
| "Photo file is required" | Use `-F "photo=@filename.jpg"` |
| "No authority found" | Check issue type is in system |
| "Port 3000 already in use" | Change PORT in .env |

---

## 📚 Documentation

- **API_SETUP_SUMMARY.md** — Full setup instructions
- **API_TESTING_GUIDE.md** — Detailed testing guide
- **QUICK_START_API.md** — 5-minute quick start

---

## ✅ Architecture Now Complete

```
┌─────────────────────────────────────────┐
│   NagarSeva Platform                    │
├─────────────────────────────────────────┤
│                                          │
│  ✅ Database Layer (db.js)              │
│     - 5 tables, pre-seeded              │
│     - 16 functions                      │
│                                          │
│  ✅ Perception Agent (step1-...)        │
│     - AI classification via Gemini      │
│     - Issue type, severity, confidence  │
│                                          │
│  ✅ API Layer (server.js) ← NEW         │
│     - Express REST API                  │
│     - Photo upload + classification     │
│     - Complaint registration            │
│     - Database persistence              │
│                                          │
│  🔲 Dashboard (not yet)                 │
│  🔲 Authority UI (not yet)              │
│  🔲 Notifications (not yet)             │
│                                          │
└─────────────────────────────────────────┘
```

---

## 🚀 You're Ready to Test!

```bash
# Quick test
npm install
# Create .env with your Gemini API key
npm start
# In another terminal:
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

**Next steps:**
1. ✅ Test with curl/Postman
2. → Build dashboard
3. → Add notifications
4. → Deploy

---

**API Layer is live!** 🎉
