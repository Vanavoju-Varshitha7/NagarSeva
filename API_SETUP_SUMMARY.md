# ✅ API Layer Complete — Ready to Test

Your API layer is now complete and connecting the Perception Agent to the Database.

## 📦 Installation Command

**Install all dependencies (express, multer, dotenv):**

```bash
npm install
```

This adds:
- ✅ `express` — Web framework
- ✅ `multer` — File upload handling
- ✅ `dotenv` — Environment variables
- ✅ `@google/generative-ai` — Already installed

## 🔑 Setup: Create .env File

Create a `.env` file in your project root with your Gemini API key:

```
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3000
```

**How to get a Gemini API key:**
1. Go to https://aistudio.google.com/apikey
2. Click "Create API Key"
3. Copy it into your `.env` file

## 🚀 Start the Server

```bash
npm start
```

**Expected output:**
```
🚀 NagarSeva API Server running on http://localhost:3000

Endpoints:
  GET  /api/health                    - Health check
  POST /api/complaints                - Submit a new complaint
  GET  /api/complaints                - List all complaints
  GET  /api/complaints/:ticketId      - Get a specific complaint
  PATCH /api/complaints/:id/status    - Update complaint status
```

---

## 🧪 Test with curl

### Option 1: Simple Health Check (No photo needed)

```bash
curl http://localhost:3000/api/health
```

### Option 2: Submit a Complaint with photo.jpg

**Use this exact command to test with your photo.jpg file:**

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole on main road" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867" \
  -F "wardId=1"
```

**Or simpler (uses default location):**

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

**Expected response:**
```json
{
  "success": true,
  "ticket_id": "NGS-2026-425931",
  "status": "OPEN",
  "message": "Complaint registered and assigned to Public Works Department",
  "complaint": {
    "id": 1,
    "ticket_id": "NGS-2026-425931",
    "issue_type": "pothole",
    "severity": "HIGH",
    "confidence": 0.92,
    "ai_analysis": {
      "reasoning": "Circular dark depression on road matching pothole profile",
      "safety_risk": "Yes - high priority"
    },
    "assigned_to": {
      "authority_name": "Public Works Department",
      "department": "Public Works"
    }
  }
}
```

---

## 📊 Complete Test Flow

**Terminal 1: Start server**
```bash
npm start
```

**Terminal 2: Run tests**

```bash
# 1. Health check
curl http://localhost:3000/api/health

# 2. Submit complaint with photo
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole"

# 3. Get all complaints
curl http://localhost:3000/api/complaints

# 4. Get specific complaint (use ticket_id from response above)
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX

# 5. Filter: Get only HIGH severity
curl "http://localhost:3000/api/complaints?severity=HIGH"

# 6. Update status (use complaint id)
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS","note":"Team assigned"}'
```

---

## 📁 What Was Created

| File | Purpose |
|------|---------|
| **server.js** | Express API server connecting everything |
| **step1-perception-agent.js** | Updated to ES modules + exportable |
| **package.json** | Updated with express, multer, dotenv scripts |
| **.env.example** | Template for environment variables |
| **uploads/** | Auto-created folder for uploaded photos |
| **nagarseva.db** | SQLite database (persists across requests) |

---

## 🔗 Data Flow

When you POST a complaint:

```
1. Client sends photo + description via curl
   ↓
2. Server uploads photo to /uploads folder
   ↓
3. Perception Agent classifies photo using Gemini API
   Returns: {issueType, severity, confidence, reasoning, safetyRisk}
   ↓
4. Server finds matching authority via db.getAuthorityForIssueType()
   ↓
5. Server generates ticket ID (NGS-2026-XXXXXX)
   ↓
6. Server saves to complaints table:
   - ticket_id
   - issue_type (from Gemini)
   - severity (from Gemini)
   - confidence (from Gemini)
   - reasoning (from Gemini)
   - safety_risk (from Gemini)
   - latitude/longitude
   - ward_id
   - authority_id
   ↓
7. Server saves evidence (photo path + AI analysis)
   ↓
8. Server returns ticket_id to client
   ↓
9. Client can track complaint using ticket_id
```

---

## 🎯 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Server health check |
| POST | `/api/complaints` | Submit new complaint (photo required) |
| GET | `/api/complaints` | List all complaints |
| GET | `/api/complaints/:ticketId` | Get one complaint |
| PATCH | `/api/complaints/:id/status` | Update complaint status |

### Query Filters for GET /api/complaints:
```bash
# By status
?status=OPEN
?status=IN_PROGRESS
?status=RESOLVED

# By severity
?severity=CRITICAL
?severity=HIGH
?severity=MEDIUM
?severity=LOW

# By issue type
?issue_type=pothole
?issue_type=streetlight

# Combine
?status=OPEN&severity=HIGH&issue_type=pothole
```

---

## 🔍 Server Console Output

When you submit a complaint, you'll see in server console:

```
📸 Processing complaint...
   Photo: photo-1784465574327.jpg
   Description: Large pothole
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

## ✨ What Each Endpoint Does

### POST /api/complaints
- Accepts multipart form data with photo + optional metadata
- Calls Perception Agent to classify the issue
- Finds matching authority using `getAuthorityForIssueType()`
- Generates unique ticket ID
- Saves to `complaints` table with all AI analysis
- Saves evidence (photo + AI JSON)
- Returns full complaint object with ticket ID

### GET /api/complaints
- Returns all complaints in database
- Supports filters: status, severity, ward_id, issue_type
- Returns array of complaint objects

### GET /api/complaints/:ticketId
- Returns single complaint by ticket ID
- 404 if not found

### PATCH /api/complaints/:id/status
- Updates complaint status
- Records change in status_history table
- Returns updated complaint

### GET /api/health
- Simple health check
- Returns server status

---

## 🛠️ Troubleshooting

### "GEMINI_API_KEY not found"
- Create .env file with your API key
- Make sure server.js can find it

### "Photo file is required"
- Use `-F "photo=@filename.jpg"` syntax
- Make sure file exists

### Port 3000 already in use
- Change PORT in .env to 3001 (or any free port)

### Module not found error
- Run `npm install` first
- Make sure all files are in project root

---

## 📋 Files Changed

- ✅ **server.js** (NEW) — Express API layer
- ✅ **step1-perception-agent.js** — Converted to ES modules, exportable
- ✅ **package.json** — Added scripts, dependencies
- ✅ **.env.example** (NEW) — Template for env vars
- ✅ **API_TESTING_GUIDE.md** (NEW) — Detailed test guide
- ✅ **db.js** — No changes (already works)
- ✅ **db-test.js** — No changes (already works)

---

## 🎉 You're Ready!

Everything is set up and ready to test:

```bash
# 1. Install
npm install

# 2. Create .env with your Gemini API key

# 3. Start server
npm start

# 4. In another terminal, test
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

**Next steps:**
1. ✅ Test the API with curl/Postman
2. → Build dashboard to view complaints
3. → Add citizen notifications
4. → Add authority management UI
5. → Deploy to production

---

**API layer is complete and ready to handle civic grievances!** 🚀
