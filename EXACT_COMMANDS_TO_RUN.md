# 🎯 EXACT COMMANDS TO RUN

## Your API is ready. Here are the exact commands:

---

## 1️⃣ Install Everything

```bash
npm install
```

**What it installs:**
- express (web server)
- multer (file upload)
- dotenv (environment variables)
- @google/generative-ai (already installed)

---

## 2️⃣ Create .env File

Create a file called `.env` in your project root with:

```
GEMINI_API_KEY=YOUR_ACTUAL_API_KEY_HERE
PORT=3000
```

**How to get API key:**
1. Go to https://aistudio.google.com/apikey
2. Click "Create API Key"
3. Copy the key
4. Paste into .env file

---

## 3️⃣ Start the Server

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

## 4️⃣ Test in Another Terminal

### First, test health endpoint (no photo needed):

```bash
curl http://localhost:3000/api/health
```

### Then, test with photo.jpg:

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole on main road" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867" \
  -F "wardId=1"
```

**This will:**
1. Upload photo.jpg
2. AI classifies it (pothole detection, severity assessment)
3. Finds "Public Works Department" as the authority
4. Generates ticket ID like NGS-2026-425931
5. Saves everything to database
6. Returns the ticket ID to you

---

## 📋 Full Test Suite (Copy & Paste)

### Terminal 1: Start Server

```bash
npm start
```

Wait for: "🚀 NagarSeva API Server running on http://localhost:3000"

### Terminal 2: Run These Commands One By One

```bash
# 1. Health check
echo "=== Health Check ==="
curl http://localhost:3000/api/health

# 2. Submit complaint with photo
echo -e "\n=== Submit Complaint ===" 
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole"

# 3. Get all complaints
echo -e "\n=== Get All Complaints ===" 
curl http://localhost:3000/api/complaints

# 4. Get only HIGH severity
echo -e "\n=== Get HIGH Severity Only ===" 
curl "http://localhost:3000/api/complaints?severity=HIGH"

# 5. Get only OPEN complaints
echo -e "\n=== Get OPEN Complaints ===" 
curl "http://localhost:3000/api/complaints?status=OPEN"

# 6. Get specific complaint by ticket ID (replace with actual ticket from response)
echo -e "\n=== Get Specific Complaint ===" 
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX

# 7. Update complaint status
echo -e "\n=== Update Status ===" 
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS","note":"Field team assigned"}'
```

---

## 🧪 One-Line Test (Fastest)

If you just want to quickly verify it works:

```bash
npm install && npm start
```

Then in another terminal:
```bash
curl -X POST http://localhost:3000/api/complaints -F "photo=@photo.jpg"
```

---

## 📊 Expected Response

When you POST with photo.jpg, you'll get back:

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
    "description": "Detected: ...",
    "severity": "HIGH",
    "status": "OPEN",
    "location": {
      "latitude": 17.3850,
      "longitude": 78.4867,
      "ward": "Ward 12 - Banjara Hills"
    },
    "ai_analysis": {
      "confidence": 0.92,
      "reasoning": "Circular dark depression on road surface matching pothole profile",
      "safety_risk": "Yes - high priority"
    },
    "assigned_to": {
      "authority_id": 1,
      "authority_name": "Public Works Department",
      "department": "Public Works"
    },
    "photo_path": "/uploads/photo-1784465574327.jpg",
    "created_at": "2026-07-19 18:30:45"
  }
}
```

---

## 🔗 What Happens Behind The Scenes

```
1. curl sends photo + description
   ↓
2. server.js receives POST /api/complaints
   ↓
3. multer saves photo to /uploads folder
   ↓
4. step1-perception-agent.js calls Gemini API
   Returns: {issueType: "pothole", severity: "HIGH", confidence: 0.92, ...}
   ↓
5. db.js finds authority: getAuthorityForIssueType("pothole", 1)
   Returns: Public Works Department
   ↓
6. Generate ticket: NGS-2026-XXXXXX (random 6 digits)
   ↓
7. insertComplaint() saves to database
   ↓
8. insertEvidence() saves photo reference + AI analysis
   ↓
9. Return JSON with ticket_id
   ↓
10. You can now query with: GET /api/complaints/NGS-2026-XXXXXX
```

---

## 🎯 What Each File Does

| File | Purpose |
|------|---------|
| **server.js** | Express API server - handles all HTTP requests |
| **step1-perception-agent.js** | Gemini AI classification - analyzes photos |
| **db.js** | Database layer - persists complaints |
| **.env** | Your Gemini API key (create this) |

---

## ✅ Checklist Before Testing

- [ ] `npm install` completed
- [ ] `.env` file created with your Gemini API key
- [ ] `photo.jpg` exists in project root
- [ ] `npm start` runs without errors
- [ ] Server shows "running on http://localhost:3000"

---

## ⚠️ Common Issues

**"GEMINI_API_KEY not found"**
→ Create .env file with your key from aistudio.google.com/apikey

**"Photo file is required"**
→ Use `-F "photo=@photo.jpg"` (note the @ symbol)

**"Port 3000 already in use"**
→ Change PORT in .env to 3001 or 3002

**Module not found errors**
→ Run `npm install` first

---

## 🚀 You're All Set!

Just run these 3 things in order:

```bash
# 1. Install
npm install

# 2. Start server (Terminal 1)
npm start

# 3. Test in another terminal (Terminal 2)
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

That's it! The entire pipeline works end-to-end:
- Photo upload ✅
- AI classification ✅
- Authority assignment ✅
- Database storage ✅
- Ticket generation ✅

---

## 📞 All Endpoints Quick Reference

```bash
# Health
curl http://localhost:3000/api/health

# Submit
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"

# List all
curl http://localhost:3000/api/complaints

# List with filter
curl "http://localhost:3000/api/complaints?severity=HIGH"

# Get one
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX

# Update
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'
```

---

**Everything is ready. Just follow the commands above!** 🎉
