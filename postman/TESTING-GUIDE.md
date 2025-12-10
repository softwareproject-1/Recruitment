# 🧪 Complete Onboarding API Testing Guide - Step by Step

This guide walks you through testing ALL 30 onboarding endpoints using Postman. Follow every step carefully.

---

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Start Your Server](#step-1-start-your-server)
3. [Step 2: Install and Setup Postman](#step-2-install-and-setup-postman)
4. [Step 3: Import Collection & Environment](#step-3-import-collection--environment)
5. [Step 4: Setup Test Data in Database](#step-4-setup-test-data-in-database)
6. [Step 5: Authentication Testing](#step-5-authentication-testing)
7. [Step 6: Test Each Endpoint Category](#step-6-test-each-endpoint-category)
8. [Step 7: Understanding Test Results](#step-7-understanding-test-results)
9. [Troubleshooting Common Issues](#troubleshooting-common-issues)

---

## Prerequisites

Before starting, make sure you have:
- ✅ Node.js installed (v18+)
- ✅ MongoDB running (locally or Atlas)
- ✅ Postman installed on your computer
- ✅ The project code in your workspace

---

## Step 1: Start Your Server

### 1.1 Open Terminal in VS Code
1. Press `Ctrl + `` (backtick) to open the terminal
2. Or go to **View → Terminal**

### 1.2 Install Dependencies (if not done)
```powershell
npm install
```

### 1.3 Create/Check .env File
Make sure you have a `.env` file in your project root with:
```
MONGO_URI=mongodb://localhost:27017/recruitment
JWT_SECRET=your-secret-key-here
PORT=3000
```

### 1.4 Start the Server
```powershell
npm run start:dev
```

### 1.5 Verify Server is Running
You should see:
```
[Nest] LOG [NestApplication] Nest application successfully started
```

Open browser and go to `http://localhost:3000` - you should see the app running.

---

## Step 2: Install and Setup Postman

### 2.1 Download Postman
1. Go to https://www.postman.com/downloads/
2. Download the Windows version
3. Run the installer
4. Open Postman (create free account if prompted, or skip)

### 2.2 Postman Interface Overview
```
┌─────────────────────────────────────────────────────────────┐
│  [Collections]  [Environments]  [History]                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌────────────────────────────────────┐  │
│  │ Collections  │  │ Request Area                        │  │
│  │ Sidebar      │  │                                     │  │
│  │              │  │ GET  [URL field                   ] │  │
│  │ - Folder 1   │  │                                     │  │
│  │   - Request  │  │ [Params] [Auth] [Headers] [Body]   │  │
│  │ - Folder 2   │  │                                     │  │
│  │              │  │ [Send Button]                       │  │
│  └──────────────┘  └────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Response Area                                          │  │
│  │ Status: 200 OK    Time: 123ms    Size: 456 B          │  │
│  │ [Body] [Cookies] [Headers] [Test Results]             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Step 3: Import Collection & Environment

### 3.1 Import the Collection
1. Open Postman
2. Click **Import** button (top-left area)
3. Click **Upload Files**
4. Navigate to your project folder: `Recruitment/postman/`
5. Select `Onboarding-Complete-Tests.postman_collection.json`
6. Click **Import**

### 3.2 Import the Environment
1. Click **Import** again
2. Select `Onboarding-Test-Environment.postman_environment.json`
3. Click **Import**

### 3.3 Select the Environment
1. Look at the top-right corner of Postman
2. Click the dropdown that says "No Environment"
3. Select **"Onboarding Test Environment"**

### 3.4 Verify Import
You should see in the left sidebar:
```
📁 Onboarding Complete API Tests
   📁 0. Authentication Setup
      └── Login as HR Manager
      └── Login as Candidate
   📁 1. ONB-001 Checklist Templates
      └── 1.1 Create Checklist Template
      └── 1.2 Get All Templates
      └── 1.3 Get Template by ID
   📁 2. ONB-002 Contract & Employee Creation
   ... (and so on)
```

---

## Step 4: Setup Test Data in Database

You need some initial data to test properly. Here's how:

### 4.1 Create a Test User (HR Manager)
Open MongoDB Compass or use mongo shell:

**Option A: Using MongoDB Compass**
1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Select your database (e.g., `recruitment`)
4. Go to `employees` collection (or create it)

**Option B: Using Terminal**
```powershell
# Connect to MongoDB
mongosh

# Use your database
use recruitment

# Insert a test HR Manager
db.employees.insertOne({
  nationalId: "1234567890",
  workEmail: "hr.manager@company.com",
  personalEmail: "hr.personal@email.com",
  firstName: "Test",
  lastName: "HRManager",
  password: "$2b$10$yourhashedpasswordhere", 
  systemRoles: ["HR_MANAGER"],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### 4.2 Create Test Data via API (Recommended)
Instead of manually inserting, use the register endpoint:

1. In Postman, create a new request:
   - **Method**: POST
   - **URL**: `http://localhost:3000/auth/register`
   - **Body** (raw JSON):
   ```json
   {
     "nationalId": "1234567890",
     "workEmail": "hr.manager@company.com",
     "personalEmail": "hr.personal@email.com",
     "firstName": "Test",
     "lastName": "HRManager",
     "password": "password123"
   }
   ```
2. Click **Send**

### 4.3 Create a Test Candidate
Same process with:
```json
{
  "nationalId": "0987654321",
  "personalEmail": "candidate@example.com",
  "firstName": "Test",
  "lastName": "Candidate",
  "password": "password123"
}
```

---

## Step 5: Authentication Testing

### 5.1 Test HR Manager Login

1. **Expand** the collection: `Onboarding Complete API Tests`
2. **Expand** folder: `0. Authentication Setup`
3. **Click** on `Login as HR Manager`
4. **Review** the request:
   - Method: POST
   - URL: `{{baseUrl}}/auth/login`
   - Body:
   ```json
   {
     "workEmail": "hr.manager@company.com",
     "password": "password123"
   }
   ```
5. **Click** the blue **Send** button
6. **Check** the response at the bottom:
   - Status should be: `200 OK`
   - Response body should contain user data

### 5.2 Understanding Cookies vs Tokens

Your API uses **HTTP-Only Cookies** for authentication. This means:
- The token is automatically stored in cookies
- Postman will automatically send it with subsequent requests
- You don't need to manually copy/paste tokens!

**To verify cookies are saved:**
1. Click the **Cookies** link under the Send button
2. You should see a `token` cookie for `localhost`

### 5.3 If Login Fails
Check these things:
1. Is your server running? (Check terminal)
2. Does the user exist in database?
3. Is the password correct?
4. Check the response error message for clues

---

## Step 6: Test Each Endpoint Category

### 📝 6.1 ONB-001: Checklist Templates

**Purpose**: HR Managers create reusable onboarding task checklists

#### Test 1.1: Create Checklist Template
1. Go to `1. ONB-001 Checklist Templates` → `1.1 Create Checklist Template`
2. Review the body - it creates a template with 5 tasks
3. Click **Send**
4. **Expected**: Status `201 Created`
5. **Check Response**: Should return the created template with an `_id`
6. The `_id` is automatically saved to `{{templateId}}` variable

**What to verify:**
- [ ] Status code is 201
- [ ] Response has `_id` field
- [ ] Response has `name`: "Engineering Onboarding Template"
- [ ] Response has `tasks` array with 5 items

#### Test 1.2: Get All Templates
1. Click on `1.2 Get All Templates`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Array containing your created template

#### Test 1.3: Get Template by ID
1. Click on `1.3 Get Template by ID`
2. Notice the URL uses `{{templateId}}` - this was auto-saved!
3. Click **Send**
4. **Expected**: Status `200 OK`
5. **Check Response**: The specific template you created

---

### 📝 6.2 ONB-002: Contract & Employee Creation

**Purpose**: Access signed contracts and create employee profiles

**⚠️ Important**: You need a contract to test this. Here's how to create one:

#### First: Create Required Data
You'll need to go through the recruitment flow first, OR manually insert test data:

**Quick Test Data Setup** (via MongoDB):
```javascript
// Insert a test contract
db.contracts.insertOne({
  offerId: ObjectId(),
  acceptanceDate: new Date(),
  grossSalary: 75000,
  signingBonus: 5000,
  status: "SIGNED",
  candidateSignature: true,
  hrSignature: true,
  managerSignature: true,
  createdAt: new Date()
})

// Get the contract ID
db.contracts.findOne({}, {_id: 1})
```

Copy the `_id` value.

#### Set the Contract ID Variable
1. Click the **eye icon** (👁) next to environment dropdown (top-right)
2. Click **Edit** on "Onboarding Test Environment"
3. Find `contractId` row
4. Paste your contract ID in the "Current Value" column
5. Click **Save**

#### Test 2.1: Get Signed Contract Details
1. Go to `2. ONB-002 Contract & Employee Creation` → `2.1 Get Signed Contract Details`
2. Click **Send**
3. **Expected**: Status `200 OK` (or 404 if contract doesn't exist)

#### Test 2.2: Create Employee from Contract
1. Click on `2.2 Create Employee from Contract`
2. Click **Send**
3. **Expected**: Status `201 Created`
4. **Check Response**: Should return `employeeId` and `onboardingId`

---

### 📝 6.3 ONB-004: Tracker & Monitoring

**Purpose**: New hires view and track their onboarding progress

#### Shortcut: Get Existing Onboardings First
1. Go to `3.3 Get All Onboardings`
2. Click **Send**
3. If response has data, variables are auto-saved!

#### Test 3.1: Get Tracker by Employee ID
1. Click on `3.1 Get Tracker by Employee ID`
2. Click **Send**
3. **Expected**: Status `200 OK` (with tracker) or `404` (if no onboarding exists)

#### Test 3.4: Apply Template to Onboarding
1. Click on `3.4 Apply Template to Onboarding`
2. This adds the template tasks to an existing onboarding
3. Click **Send**
4. **Expected**: Status `200 OK`

#### Test 3.5: Update Task Status
1. Click on `3.5 Update Task Status`
2. Notice: URL has `/tasks/0/status` - this updates task at index 0
3. Click **Send**
4. **Expected**: Status `200 OK`
5. **Check Response**: Task status should be "IN_PROGRESS"

#### Test 3.6: Complete Task
1. Click on `3.6 Complete Task`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Task should be marked complete

---

### 📝 6.4 ONB-005: Reminders

**Purpose**: Send reminders for overdue/pending tasks

#### Test 4.1: Send Task Reminder
1. Go to `4. ONB-005 Reminders` → `4.1 Send Task Reminder`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: `{ "sent": true, "message": "..." }`

#### Test 4.2: Get Overdue Tasks
1. Click on `4.2 Get Overdue Tasks`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Array of overdue tasks (may be empty)

#### Test 4.3: Send Bulk Reminders
1. Click on `4.3 Send Bulk Reminders`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: `{ "remindersSent": X, "tasksReminded": [...] }`

---

### 📝 6.5 ONB-007: Document Management

**Purpose**: Upload and verify compliance documents

#### Test 5.1: Upload Compliance Document
1. Go to `5. ONB-007 Document Management` → `5.1 Upload Compliance Document`
2. Review body - it simulates uploading an ID card
3. Click **Send**
4. **Expected**: Status `201 Created`
5. **Check Response**: Should return document record with `_id`

#### Test 5.2: Verify Document
1. Click on `5.2 Verify Document`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Document with `verified: true`

#### Test 5.3: Get Compliance Status
1. Click on `5.3 Get Compliance Status`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Shows compliance status with `isCompliant` field

---

### 📝 6.6 Candidate Document Uploads

**Purpose**: Candidates upload signed contracts and forms

**⚠️ Switch to Candidate Token**: These requests use `{{candidateToken}}`

#### First: Login as Candidate
1. Go back to `0. Authentication Setup` → `Login as Candidate`
2. Click **Send**
3. Verify login successful

#### Test 6.1: Upload Signed Contract
1. Go to `6. Candidate Document Uploads` → `6.1 Upload Signed Contract`
2. Notice: Authorization header uses `{{candidateToken}}`
3. Click **Send**
4. **Expected**: Status `200 OK` or `201 Created`

#### Test 6.2: Upload Onboarding Form
1. Click on `6.2 Upload Onboarding Form`
2. Click **Send**
3. **Expected**: Status `200 OK` or `201 Created`

---

### 📝 6.7 ONB-009: System Access

**Purpose**: Provision system access (email, VPN, etc.)

**Switch back to HR Manager**: Login again if needed

#### Test 7.1: Provision System Access
1. Go to `7. ONB-009 System Access` → `7.1 Provision System Access`
2. Review body - requests email, vpn, jira, slack, github access
3. Click **Send**
4. **Expected**: Status `201 Created`

#### Test 7.2: Get Provisioning Status
1. Click on `7.2 Get Provisioning Status`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: Status of each system provisioning

---

### 📝 6.8 ONB-012: Resource Reservations

**Purpose**: Reserve equipment, desk, and access cards

#### Test 8.1: Reserve Equipment
1. Go to `8. ONB-012 Resource Reservations` → `8.1 Reserve Equipment`
2. Review body - reserves a MacBook Pro
3. Click **Send**
4. **Expected**: Status `201 Created`

#### Test 8.2: Reserve Desk
1. Click on `8.2 Reserve Desk`
2. Click **Send**
3. **Expected**: Status `201 Created`

#### Test 8.3: Reserve Access Card
1. Click on `8.3 Reserve Access Card`
2. Click **Send**
3. **Expected**: Status `201 Created`

#### Test 8.4: Get All Reservations
1. Click on `8.4 Get All Reservations`
2. Click **Send**
3. **Expected**: Status `200 OK`
4. **Check Response**: All 3 reservations should appear

---

### 📝 6.9 ONB-013: Automated Provisioning

**Purpose**: Schedule automatic account creation/revocation

#### Test 9.1: Schedule Provisioning
1. Go to `9. ONB-013 Automated Provisioning` → `9.1 Schedule Provisioning`
2. Click **Send**
3. **Expected**: Status `201 Created`
4. **Check Response**: `{ "scheduled": true, "scheduledFor": "...", "taskId": "..." }`

#### Test 9.2: Schedule Revocation
1. Click on `9.2 Schedule Revocation`
2. Click **Send**
3. **Expected**: Status `201 Created`

---

### 📝 6.10 ONB-018 & ONB-019: Payroll

**Purpose**: Initiate payroll and process signing bonuses

#### Test 10.1: Initiate Payroll
1. Go to `10. ONB-018 & ONB-019 Payroll` → `10.1 Initiate Payroll`
2. Click **Send**
3. **Expected**: Status `201 Created`

#### Test 10.2: Process Signing Bonus
1. Click on `10.2 Process Signing Bonus`
2. Click **Send**
3. **Expected**: Status `201 Created`
4. **Check Response**: Bonus processing result

---

### 📝 6.11 Cancel Onboarding (BR 20)

**Purpose**: Cancel onboarding for no-shows

**⚠️ Warning**: This will cancel the onboarding! Only test if you're done with other tests.

#### Test 11.1: Cancel Onboarding
1. Go to `11. Cancel Onboarding (BR 20)` → `11.1 Cancel Onboarding`
2. Review body - cancels for "no-show" reason
3. Click **Send**
4. **Expected**: Status `200 OK`
5. **Check Response**: Cancellation confirmation

---

## Step 7: Understanding Test Results

### 7.1 Viewing Test Results
After each request:
1. Click the **Test Results** tab in the response area
2. You'll see passed/failed tests like:
   ```
   ✅ PASS  Status code is 201
   ✅ PASS  Template has ID
   ✅ PASS  Template has name
   ```

### 7.2 Running All Tests at Once
1. Right-click on the collection name
2. Select **Run collection**
3. Click **Run Onboarding Complete API Tests**
4. Watch the results!

### 7.3 Interpreting Results

| Status Code | Meaning | Action |
|-------------|---------|--------|
| 200 | Success (GET, PUT) | ✅ Test passed |
| 201 | Created (POST) | ✅ Test passed |
| 400 | Bad Request | Check your request body |
| 401 | Unauthorized | Login again, check token |
| 403 | Forbidden | Wrong user role |
| 404 | Not Found | ID doesn't exist |
| 500 | Server Error | Check server logs |

---

## Troubleshooting Common Issues

### Issue 1: "Unauthorized" (401) Error
**Cause**: Token expired or missing

**Solution**:
1. Go to `Login as HR Manager`
2. Click **Send**
3. Try your request again

### Issue 2: "Not Found" (404) Error
**Cause**: The ID doesn't exist in database

**Solution**:
1. Check if you've set the variable (click 👁 eye icon)
2. Create the required data first
3. Use `Get All Onboardings` to find valid IDs

### Issue 3: "Bad Request" (400) Error
**Cause**: Invalid request body

**Solution**:
1. Check the response body for error details
2. Verify required fields are present
3. Check data types (string vs number)

### Issue 4: Connection Refused
**Cause**: Server not running

**Solution**:
1. Check terminal - is server started?
2. Run `npm run start:dev`
3. Wait for "successfully started" message

### Issue 5: Variables Not Saving
**Cause**: Test script error

**Solution**:
1. Check if previous request succeeded (201/200)
2. Manually set variable via eye icon
3. Look at Console (View → Postman Console)

---

## 📊 Complete Endpoint Checklist

Use this to track your testing progress:

### ONB-001: Checklist Templates
- [ ] POST /onboarding/templates
- [ ] GET /onboarding/templates
- [ ] GET /onboarding/templates/:templateId
- [ ] POST /onboarding/:onboardingId/apply-template

### ONB-002: Contract & Employee
- [ ] GET /onboarding/contracts/:contractId
- [ ] POST /onboarding/contracts/:contractId/create-employee

### ONB-004: Tracker
- [ ] GET /onboarding/tracker/employee/:employeeId
- [ ] GET /onboarding/tracker/:onboardingId
- [ ] GET /onboarding/all
- [ ] PUT /onboarding/:onboardingId/tasks/:taskIndex/status
- [ ] POST /onboarding/:onboardingId/tasks/:taskIndex/complete

### ONB-005: Reminders
- [ ] POST /onboarding/:onboardingId/tasks/:taskIndex/remind
- [ ] GET /onboarding/overdue-tasks
- [ ] POST /onboarding/reminders/send-bulk

### ONB-007: Documents
- [ ] POST /onboarding/documents/upload
- [ ] POST /onboarding/documents/:documentId/verify
- [ ] GET /onboarding/compliance/:onboardingId

### Candidate Uploads
- [ ] POST /onboarding/contracts/:contractId/upload-signed
- [ ] POST /onboarding/:onboardingId/forms/upload

### ONB-009: System Access
- [ ] POST /onboarding/:onboardingId/provision-access
- [ ] GET /onboarding/:onboardingId/provisioning-status

### ONB-012: Reservations
- [ ] POST /onboarding/:onboardingId/reserve-equipment
- [ ] POST /onboarding/:onboardingId/reserve-desk
- [ ] POST /onboarding/:onboardingId/reserve-access-card
- [ ] GET /onboarding/:onboardingId/reservations

### ONB-013: Automated Provisioning
- [ ] POST /onboarding/:onboardingId/schedule-provisioning
- [ ] POST /onboarding/schedule-revocation

### ONB-018 & ONB-019: Payroll
- [ ] POST /onboarding/:onboardingId/initiate-payroll
- [ ] POST /onboarding/:onboardingId/process-signing-bonus

### Cancellation
- [ ] DELETE /onboarding/:onboardingId

---

## 🎉 You're Done!

You've successfully tested all 30 onboarding endpoints! 

**Next Steps:**
1. Document any failed tests
2. Check server logs for errors
3. Fix any issues found
4. Re-run failed tests

**Questions?** Check the response body for detailed error messages - they usually explain what went wrong!
