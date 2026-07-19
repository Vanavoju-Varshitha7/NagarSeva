# 📍 Geolocation Quick Test Guide

## 🚀 Start & Test (60 Seconds)

### Terminal 1: Start Server
```bash
npm start
```

### Browser: Visit
```
http://localhost:3000
```

### Permission Prompt
You'll see:
```
"nagarseva-test.local wants to know your location"
```

**Click: "Allow"** ← This is what you want

---

## 🗺️ What You'll See

### 1. Status Message (Green, 3 sec)
```
✓ Location acquired
```

### 2. Interactive Map
- Your location as a draggable pin
- Centered on your GPS coordinates
- "📍 Center" button to re-center

### 3. Address Below Map
```
Main Street, Hyderabad, Telangana
📍 17.360589, 78.474020
```

### 4. Upload Photo
- Drag photo into drop zone
- Add optional description
- Click green button

### 5. Submit
- Location (lat/lng) automatically sent
- Server validates it's present
- On success: ticket ID with location

---

## 🎯 Test Steps

1. ✅ Start server
2. ✅ Visit localhost:3000
3. ✅ Allow location (permission prompt)
4. ✅ See "✓ Location acquired"
5. ✅ See map with your location
6. ✅ Drag marker to test (address updates)
7. ✅ Click "📍 Center" to re-center
8. ✅ Upload photo
9. ✅ Submit
10. ✅ See ticket ID

---

## ❌ If Permission Denied

**You'll see:**
```
📍 Permission denied. Click the 📍 button to try again,
or drag the marker to set location manually.
```

**Do this:**
- Drag the marker pin to your location
- Submit anyway (coordinates set manually)

---

## 📊 Key Changes

### Frontend
✅ Auto-requests GPS on page load
✅ Shows interactive map with Leaflet.js
✅ Draggable marker pin
✅ Real-time address lookup
✅ Sends lat/lng to server

### Backend
✅ Latitude & longitude now REQUIRED
✅ Rejects if coordinates missing
✅ Validates coordinate ranges
✅ Error if coordinates invalid

---

## 🗺️ Map Features

- **Drag marker** → Position updates
- **📍 Center button** → Re-center on GPS
- **Scroll wheel** → Zoom in/out
- **Double-click** → Zoom to location
- **Pinch (mobile)** → Zoom in/out

---

## 📍 What Gets Sent

**Before:**
```json
{
  "photo": [file],
  "description": "text"
  // No location (used defaults)
}
```

**Now:**
```json
{
  "photo": [file],
  "description": "text",
  "latitude": 17.360589,      ← From GPS or dragged pin
  "longitude": 78.474020       ← From GPS or dragged pin
}
```

---

## ✅ Testing Checklist

- [ ] Server running
- [ ] Browser at localhost:3000
- [ ] Permission prompt visible
- [ ] "Allow" clicked
- [ ] "✓ Location acquired" shows
- [ ] Map visible with pin
- [ ] Address displayed
- [ ] Coordinates shown
- [ ] Marker draggable
- [ ] "📍 Center" button works
- [ ] Photo uploaded
- [ ] Submit successful
- [ ] Ticket returned

---

**Everything should work!** 🎉

Try it now:
```bash
npm start
```

Visit: http://localhost:3000
