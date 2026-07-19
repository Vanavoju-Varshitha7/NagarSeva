# 🚀 Quick Start — API Layer (5 Minutes)

## 1️⃣ Install Dependencies

```bash
npm install
```

## 2️⃣ Create .env File

Create ``.env`` in project root:
```
GEMINI_API_KEY=your_key_from_https://aistudio.google.com/apikey
PORT=3000
```

## 3️⃣ Start Server

```bash
npm start
```

Server runs on: **http://localhost:3000**

## 4️⃣ Test (In another terminal)

### Simple test - no photo needed:
```bash
curl http://localhost:3000/api/health
```

### Main test - submit complaint with photo:
```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

**Response includes:**
- ✅ Ticket ID (NGS-2026-XXXXXX)
- ✅ Issue type (from AI)
- ✅ Severity (from AI)
- ✅ Confidence score
- ✅ Authority assigned
- ✅ Safety assessment

---

## 📊 All Endpoints

```bash
# Health
curl http://localhost:3000/api/health

# Submit complaint
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Your text" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867"

# List all
curl http://localhost:3000/api/complaints

# List with filters
curl "http://localhost:3000/api/complaints?severity=HIGH"
curl "http://localhost:3000/api/complaints?status=OPEN"
curl "http://localhost:3000/api/complaints?issue_type=pothole"

# Get one by ticket ID
curl http://localhost:3000/api/complaints/NGS-2026-123456

# Update status
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS","note":"Working on it"}'
```

---

## 📁 File Structure

```
project/
├── db.js                      (database layer)
├── db-test.js                 (test database)
├── server.js                  (API server) ← NEW
├── step1-perception-agent.js  (AI classifier) ← UPDATED
├── package.json               (updated)
├── .env                       (create this)
├── .env.example               (template)
├── nagarseva.db               (auto-created)
├── uploads/                   (auto-created, photos saved here)
└── API_TESTING_GUIDE.md       (detailed guide)
```

---

## 🔄 Data Flow

```
Photo upload
    ↓
AI classifies (Perception Agent + Gemini)
    ↓
Find matching authority
    ↓
Generate ticket ID (NGS-2026-XXXXXX)
    ↓
Save to database
    ↓
Return ticket to user
```

---

## ✅ What Works

- ✅ POST complaint with photo
- ✅ AI classification via Gemini
- ✅ Authority assignment
- ✅ Ticket ID generation
- ✅ Database persistence
- ✅ Evidence storage
- ✅ Query complaints
- ✅ Update status

---

## 💡 Example Response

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
    "assigned_to": {
      "authority_name": "Public Works Department"
    }
  }
}
```

---

**That's it! Full complaint API working in 5 minutes.** 🎉
