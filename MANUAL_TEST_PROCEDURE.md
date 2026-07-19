# MANUAL TEST PROCEDURE - LOGIN FLOW VERIFICATION

This document provides step-by-step instructions to manually test the login flow with console debugging.

## ✅ PREREQUISITES

- [ ] Server running on port 3000 (run `npm start`)
- [ ] Browser with Developer Tools support (Chrome, Firefox, Safari, Edge)
- [ ] Admin account exists: admin@nagarseva.gov / admin123

## 🎯 TEST PROCEDURE

### Phase 1: Setup (1 minute)

#### 1.1 Start Server
```bash
npm start
```

Expected terminal output:
```
🚀 NagarSeva API Server running on http://localhost:3000
```

#### 1.2 Open Browser
- Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari
- Type in address bar: `http://localhost:3000/login.html`
- Press Enter

#### 1.3 Open Developer Tools
- **Chrome/Edge**: Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Firefox**: Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Safari**: `Cmd+Option+I` (Mac)

#### 1.4 Navigate to Console Tab
In Developer Tools, click the "Console" tab (not Elements, not Network, not Application)

---

### Phase 2: Test Successful Admin Login (2 minutes)

#### 2.1 Clear Console (Optional)
Right-click in console and select "Clear console" or press `Ctrl+Shift+K`

#### 2.2 Enter Email Address
- Click on the "Email Address" input field
- Type: `admin@nagarseva.gov`

#### 2.3 Enter Password
- Click on the "Password" input field
- Type: `admin123`

#### 2.4 Start Console Observation
- Position your browser and DevTools so you can see both the login form AND the console
- Watch the console as you click the button

#### 2.5 Click "Log In" Button
- Click the green "Log In" button
- Immediately look at the console

#### 2.6 Observe Console Output

You should see (in order):

```
═══════════════════════════════════════
🔐 LOGIN FORM SUBMITTED
═══════════════════════════════════════

📋 Form Data:
   Email: admin@nagarseva.gov
   Password: (hidden)
   Mode: LOGIN

🔄 Loading state enabled, button disabled

📤 Preparing LOGIN request to: /api/auth/login

📦 Request Body:
{
  "email": "admin@nagarseva.gov",
  "password": "admin123"
}

📡 Sending fetch request...

✅ Response received from server
   Status Code: 200
   Status Text: OK
   Response OK: true

📥 Response Data:
{
  "success": true,
  "message": "Logged in successfully",
  "token": "abc123def456....",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@nagarseva.gov",
    "role": "admin",
    "ward_id": null,
    "created_at": "..."
  }
}

✅ AUTH SUCCESS
   Token: abc123def456...
   User: {"id":1,"name":"Admin","email":"admin@nagarseva.gov","role":"admin",...}

💾 Stored token and user in localStorage

✓ Logged in as admin@nagarseva.gov

🔄 Redirecting to: /admin.html

→ Admin redirect...

═══════════════════════════════════════
```

#### 2.7 Verify Redirect
- Page should automatically redirect to: `http://localhost:3000/admin.html`
- Admin dashboard should load
- You should see the map with sample complaints
- Button text "Log In" should have disappeared

#### ✅ Test 2 Result: PASS or FAIL?
- **PASS**: Console shows all messages above, page redirects to admin dashboard
- **FAIL**: Note which message is missing or what error you see

---

### Phase 3: Test Failed Login (Wrong Password) (2 minutes)

#### 3.1 Go Back to Login Page
- If redirected to admin, click back button or type in address bar: `http://localhost:3000/login.html`

#### 3.2 Clear Console
- Right-click in console and select "Clear console"

#### 3.3 Enter Wrong Credentials
- Email: `admin@nagarseva.gov`
- Password: `wrongpassword123`

#### 3.4 Click "Log In"

#### 3.5 Observe Console Output

You should see:

```
═══════════════════════════════════════
🔐 LOGIN FORM SUBMITTED
═══════════════════════════════════════

📋 Form Data:
   Email: admin@nagarseva.gov
   Password: (hidden)
   Mode: LOGIN

...

✅ Response received from server
   Status Code: 401
   Status Text: Unauthorized
   Response OK: false

📥 Response Data:
{
  "error": "Invalid credentials",
  "message": "Email or password is incorrect"
}

❌ SERVER RETURNED ERROR

❌ ERROR CAUGHT IN TRY-CATCH
Error Message: Email or password is incorrect
Full Error: Error: Email or password is incorrect

⚠️ SHOWING ERROR: Email or password is incorrect

🔄 Loading state disabled, button re-enabled

═══════════════════════════════════════
```

#### 3.6 Verify Error Display
- Error message should appear on page: "Email or password is incorrect"
- Message should be in a red/pink banner above the form
- Button should return to normal "Log In" text and be clickable
- Page should NOT redirect

#### ✅ Test 3 Result: PASS or FAIL?
- **PASS**: Console shows error flow, error message visible on page, button re-enabled
- **FAIL**: Note what's different from expected

---

### Phase 4: Test Form Validation (Empty Fields) (1 minute)

#### 4.1 Clear Form
- Clear both email and password fields (they should be empty)

#### 4.2 Clear Console
- Right-click in console: "Clear console"

#### 4.3 Click "Log In" with Empty Fields

#### 4.4 Observe Console

You should see:

```
═══════════════════════════════════════
🔐 LOGIN FORM SUBMITTED
═══════════════════════════════════════

📋 Form Data:
   Email: (empty)
   Password: (empty)
   Mode: LOGIN

❌ VALIDATION FAILED: Missing fields

⚠️ SHOWING ERROR: Please fill in all fields

═══════════════════════════════════════
```

#### 4.5 Verify Behavior
- Error message "Please fill in all fields" should appear
- No network request should be made (validation stops it)
- Button should not enter loading state

#### ✅ Test 4 Result: PASS or FAIL?

---

### Phase 5: Test Signup Then Login (3 minutes)

#### 5.1 Click "Sign Up" Tab
On the login page, click the "Sign Up" button

#### 5.2 Fill Signup Form
- Name: `Test User`
- Email: `testuser@example.com`
- Password: `test123456`
- Role: Select "Citizen"

#### 5.3 Click "Create Account"

#### 5.4 Observe Console

You should see successful signup flow with token and redirect to index.html

#### 5.5 Go Back to Login
- URL: `http://localhost:3000/login.html`

#### 5.6 Log In with New Account
- Email: `testuser@example.com`
- Password: `test123456`
- Click "Log In"

#### 5.7 Observe Console

Should see success messages and redirect to `/index.html` (not /admin.html since role is citizen)

#### 5.8 Verify Redirect
Page should load citizen dashboard

#### ✅ Test 5 Result: PASS or FAIL?

---

## 📋 RESULTS SUMMARY

After running all tests, fill in the results:

| Test | Description | Expected | Result |
|------|-------------|----------|--------|
| 1 | Admin login success | Console shows ✅ AUTH SUCCESS, redirects to /admin.html | ☐ PASS ☐ FAIL |
| 2 | Wrong password | Console shows ❌ ERROR, error message on page | ☐ PASS ☐ FAIL |
| 3 | Empty fields | Console shows ❌ VALIDATION FAILED | ☐ PASS ☐ FAIL |
| 4 | Signup + login | Both succeed, redirects correctly | ☐ PASS ☐ FAIL |
| 5 | Token in storage | localStorage has token and user | ☐ PASS ☐ FAIL |

---

## 🔍 CONSOLE MESSAGE CHECKLIST

For Test 2 (successful admin login), verify you see ALL of these messages in order:

- [ ] `🔐 LOGIN FORM SUBMITTED`
- [ ] `📋 Form Data:` with email and password
- [ ] `🔄 Loading state enabled`
- [ ] `📤 Preparing LOGIN request to: /api/auth/login`
- [ ] `📦 Request Body:` with JSON
- [ ] `📡 Sending fetch request...`
- [ ] `✅ Response received from server`
- [ ] `Status Code: 200`
- [ ] `Response OK: true`
- [ ] `📥 Response Data:` with token and user
- [ ] `✅ AUTH SUCCESS`
- [ ] `Token: abc123...`
- [ ] `User: {...}`
- [ ] `💾 Stored token and user in localStorage`
- [ ] `✓ Logged in as admin@nagarseva.gov`
- [ ] `🔄 Redirecting to: /admin.html`
- [ ] `→ Admin redirect...`

---

## 🧠 UNDERSTANDING THE FLOW

### What happens when you click "Log In":

1. **Form Submission** → `🔐 LOGIN FORM SUBMITTED` in console
2. **Data Extraction** → Form fields read: email, password
3. **Validation** → Check fields not empty
4. **Request Build** → Create request object with email/password as JSON
5. **Network Send** → POST request to `/api/auth/login`
6. **Server Processing** → Server verifies credentials against database
7. **Response Receive** → Browser receives response (200 or 401)
8. **Response Parse** → JSON parsed to get token and user
9. **Success Check** → If 200, proceed to storage; if 401, show error
10. **Token Storage** → Store token and user in browser localStorage
11. **Redirect** → Change window.location based on user role

---

## 📱 CHECKING BROWSER STORAGE

After successful login, verify token is stored:

1. In DevTools, go to **Application** tab (or **Storage** on Firefox)
2. In left sidebar, click **Local Storage**
3. Click the domain (e.g., `http://localhost:3000`)
4. You should see:
   - Key: `token` | Value: (long hex string like `abc123def456...`)
   - Key: `user` | Value: (JSON object `{"id":1,"name":"Admin",...}`)

If these don't appear, the login failed or redirect happened before storage.

---

## 🚨 TROUBLESHOOTING

### Issue: Nothing in console
**Solution**:
1. Hard refresh: `Ctrl+Shift+R` (Windows) / `Cmd+Shift+R` (Mac)
2. Make sure you're on Console tab (not Elements)
3. Try logging in again

### Issue: "Failed to fetch" error
**Solution**:
1. Check terminal - is server running?
2. Run `npm start` if not
3. Try again

### Issue: Console shows error but page looks broken
**Solution**:
1. Check the error message in console
2. If it says "Email or password is incorrect" → wrong credentials
3. If it says "Failed to fetch" → server not running

### Issue: No error message on page after failure
**Solution**:
1. Check browser console for JavaScript errors (red X)
2. Hard refresh page
3. Try again

---

## ✅ SIGN-OFF

When all tests pass:

**Date Tested**: _______________

**Tester Name**: _______________

**All Console Messages Visible**: ☐ Yes ☐ No

**All Tests Passed**: ☐ Yes ☐ No

**Notes/Issues**: 

```
_________________________________________________

_________________________________________________

_________________________________________________
```

---

## 🎯 NEXT STEP

Once you complete all tests, report the results:
- Which tests passed
- Which tests failed (if any)
- What console messages you saw
- Any errors or unexpected behavior

This will help verify the entire login debugging system is working!
