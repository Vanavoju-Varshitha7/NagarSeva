# 🚀 API Layer Setup & Testing Guide

## Installation

### Step 1: Install Dependencies

```bash
npm install
```

This will install:
- `express` — Web framework
- `multer` — File upload handling
- `dotenv` — Environment variables
- `@google/generative-ai` — Gemini API

### Step 2: Create .env file

Create a `.env` file in the project root with your Gemini API key:

```bash
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3000
```

**How to get a Gemini API key:**
1. Go to https://aistudio.google.com/apikey
2. Click "Create API Key"
3. Copy the key and paste it into `.env`

### Step 3: Start the Server

```bash
npm start
```

Or with npm run:

```bash
npm run dev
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

## Testing the API

### 1. Health Check (No Setup Needed)

```bash
curl http://localhost:3000/api/health
```

**Response:**
```json
{
  "status": "ok",
  "message": "NagarSeva API Server is running",
  "timestamp": "2026-07-19T18:30:00.000Z"
}
```

---

### 2. Submit a Complaint (With Photo)

This is the main endpoint. It:
1. Accepts a photo file
2. Classifies it with Gemini (Perception Agent)
3. Finds the matching authority
4. Generates a ticket ID
5. Saves to the database

#### Using curl with photo.jpg:

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Pothole near the main road" \
  -F "latitude=17.3850" \
  -F "longitude=78.4867" \
  -F "wardId=1"
```

#### Breakdown:
- `-X POST` — HTTP POST method
- `http://localhost:3000/api/complaints` — API endpoint
- `-F "photo=@photo.jpg"` — Upload photo.jpg file
- `-F "description=..."` — Optional description
- `-F "latitude=17.3850"` — Optional (default: 17.4065 - Hyderabad)
- `-F "longitude=78.4867"` — Optional (default: 78.4772 - Hyderabad)
- `-F "wardId=1"` — Optional (default: 1 - Ward 12 - Banjara Hills)

#### Example with just the photo:

```bash
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg"
```

**Response (Example):**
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
    "description": "Large pothole near the market entrance",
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

### 3. Get All Complaints

```bash
curl http://localhost:3000/api/complaints
```

**With filters:**

```bash
# Get all HIGH severity complaints
curl "http://localhost:3000/api/complaints?severity=HIGH"

# Get all OPEN complaints
curl "http://localhost:3000/api/complaints?status=OPEN"

# Get all potholes
curl "http://localhost:3000/api/complaints?issue_type=pothole"

# Combine filters
curl "http://localhost:3000/api/complaints?status=OPEN&severity=HIGH&issue_type=pothole"
```

**Response:**
```json
{
  "success": true,
  "count": 1,
  "filters": null,
  "complaints": [
    {
      "id": 1,
      "ticket_id": "NGS-2026-425931",
      "issue_type": "pothole",
      "description": "Large pothole...",
      "severity": "HIGH",
      "status": "OPEN",
      "location": {
        "latitude": 17.3850,
        "longitude": 78.4867,
        "ward": "Ward 12 - Banjara Hills"
      },
      "ai_analysis": {
        "confidence": 0.92,
        "reasoning": "...",
        "safety_risk": "Yes - high priority"
      },
      "assigned_to": {
        "authority_name": "Public Works Department",
        "department": "Public Works"
      },
      "created_at": "2026-07-19 18:30:45",
      "updated_at": "2026-07-19 18:30:45"
    }
  ]
}
```

---

### 4. Get a Specific Complaint

```bash
curl http://localhost:3000/api/complaints/NGS-2026-425931
```

**Response:**
```json
{
  "success": true,
  "complaint": {
    "id": 1,
    "ticket_id": "NGS-2026-425931",
    "issue_type": "pothole",
    "description": "Large pothole...",
    "severity": "HIGH",
    "status": "OPEN",
    "location": {
      "latitude": 17.3850,
      "longitude": 78.4867,
      "ward": "Ward 12 - Banjara Hills"
    },
    "ai_analysis": {
      "confidence": 0.92,
      "reasoning": "...",
      "safety_risk": "Yes - high priority"
    },
    "assigned_to": {
      "authority_id": 1,
      "authority_name": "Public Works Department",
      "department": "Public Works"
    },
    "created_at": "2026-07-19 18:30:45",
    "updated_at": "2026-07-19 18:30:45"
  }
}
```

---

### 5. Update Complaint Status

```bash
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "note": "Field team assigned and mobilized"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Status updated to IN_PROGRESS",
  "complaint": {
    "id": 1,
    "ticket_id": "NGS-2026-425931",
    "status": "IN_PROGRESS",
    "updated_at": "2026-07-19 18:35:22"
  }
}
```

---

## Using Postman Instead of curl

### 1. Create POST request

- **Method**: POST
- **URL**: `http://localhost:3000/api/complaints`
- **Headers**: (none needed for multipart)

### 2. Go to "Body" tab

- Select **form-data**
- Add fields:
  - `photo` (type: File) → Select your photo.jpg
  - `description` (type: Text) → "Pothole on main road"
  - `latitude` (type: Text) → "17.3850"
  - `longitude` (type: Text) → "78.4867"
  - `wardId` (type: Text) → "1"

### 3. Click "Send"

Watch the response come back with your new complaint!

---

## Testing Workflow

### Quick Full Test:

```bash
# Terminal 1: Start the server
npm start

# Terminal 2: Run these commands one by one

# 1. Health check
curl http://localhost:3000/api/health

# 2. Submit complaint with photo
curl -X POST http://localhost:3000/api/complaints \
  -F "photo=@photo.jpg" \
  -F "description=Large pothole"

# 3. Get all complaints (copy ticket_id from response above)
curl http://localhost:3000/api/complaints

# 4. Get specific complaint
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX

# 5. Update status
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS","note":"Team assigned"}'

# 6. Get again to see updated status
curl http://localhost:3000/api/complaints/NGS-2026-XXXXXX
```

---

## What Happens When You POST a Complaint

**Console output from server:**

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

## Data Flow

```
1. Browser/curl sends photo + description
   ↓
2. Server uploads photo to /uploads folder
   ↓
3. Perception Agent classifies photo with Gemini
   ↓
4. Get authority for issue type + ward
   ↓
5. Generate ticket ID (NGS-2026-XXXXXX)
   ↓
6. Save to complaints table with:
   - ticket_id
   - issue_type (from Gemini)
   - severity (from Gemini)
   - confidence (from Gemini)
   - reasoning (from Gemini)
   - safety_risk (from Gemini)
   - location (lat/long)
   - authority assignment
   ↓
7. Save evidence (photo path + AI analysis JSON)
   ↓
8. Return ticket_id to user
   ↓
9. User can track with ticket_id
```

---

## Troubleshooting

### Error: "GEMINI_API_KEY not found"

**Solution**: Create a `.env` file with your API key

```bash
echo "GEMINI_API_KEY=your_key_here" > .env
```

### Error: "Photo file is required"

**Solution**: Make sure you're using `-F "photo=@filename.jpg"` with the correct filename

### Error: "No authority found for issue type"

**Solution**: This happens if the Perception Agent returns an issue type we don't have an authority for. Check that the issue type is one of: pothole, streetlight, drainage, illegal_dumping, unsafe_area, encroachment

### Server won't start on port 3000

**Solution**: Change the port in `.env`:

```
PORT=3001
```

Then run: `npm start`

---

## API Endpoints Summary

| Method | Endpoint | Purpose | Body/Params |
|--------|----------|---------|------------|
| POST | `/api/complaints` | Create complaint | form-data: photo, description, latitude, longitude, wardId |
| GET | `/api/complaints` | List all | ?status=OPEN&severity=HIGH&issue_type=pothole |
| GET | `/api/complaints/:ticketId` | Get one | - |
| PATCH | `/api/complaints/:id/status` | Update status | JSON: {status, note} |
| GET | `/api/health` | Server health | - |

---

## Next Steps

Once testing works:
1. ✅ API layer tested
2. → Build dashboard to query complaints
3. → Add citizen notification system
4. → Add authority management interface
5. → Add SLA tracking & alerts

**Happy testing!** 🚀
