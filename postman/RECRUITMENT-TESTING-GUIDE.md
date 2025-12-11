# 🧪 Complete Recruitment API Testing Guide - Step by Step

This guide walks you through testing ALL recruitment endpoints using Postman. Follow every step carefully.

---

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Start Your Server](#step-1-start-your-server)
3. [Step 2: Import Collection & Environment](#step-2-import-collection--environment)
4. [Step 3: Authentication Setup](#step-3-authentication-setup)
5. [Step 4: Test Each Endpoint Category](#step-4-test-each-endpoint-category)
6. [User Story to Endpoint Mapping](#user-story-to-endpoint-mapping)
7. [Troubleshooting Common Issues](#troubleshooting-common-issues)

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

## Step 2: Import Collection & Environment

### 2.1 Import the Collection
1. Open Postman
2. Click **Import** button (top-left area)
3. Click **Upload Files**
4. Navigate to your project folder: `Recruitment/postman/`
5. Select `Recruitment-Complete-Tests.postman_collection.json`
6. Click **Import**

### 2.2 Import the Environment
1. Click **Import** again
2. Select `Recruitment-Test-Environment.postman_environment.json`
3. Click **Import**

### 2.3 Select the Environment
1. Look at the top-right corner of Postman
2. Click the dropdown that says "No Environment"
3. Select **"Recruitment Test Environment"**

### 2.4 Verify Import
You should see in the left sidebar:
```
📁 Recruitment Complete API Tests
   📁 0. Authentication Setup
   📁 1. REC-003 Job Templates
   📁 2. REC-004 Hiring Process Stages
   📁 3. REC-023 Job Requisitions & Publishing
   📁 4. REC-007 Candidate Applications
   📁 5. REC-008 & REC-017 Status Tracking
   📁 6. REC-022 Rejection
   📁 7. REC-010 & REC-021 Interviews
   📁 8. REC-011 & REC-020 Feedback & Scoring
   📁 9. REC-030 Referrals
   📁 10. REC-028 Consent Management
   📁 11. REC-014 Offer Management & Approval
   📁 12. REC-018 E-Signed Offer Letters
   📁 13. REC-029 Contracts & Onboarding Trigger
   📁 14. REC-009 Recruitment Analytics
```

---

## Step 3: Authentication Setup

Your API uses **HTTP-Only Cookies** for authentication. This means:
- The token is automatically stored in cookies after login
- Postman will automatically send it with subsequent requests
- You don't need to manually copy/paste tokens!

### 3.1 Register & Login Flow

Run the requests in order from folder **"0. Authentication Setup"**:

| # | Request | Purpose |
|---|---------|---------|
| 0.1 | Register HR Manager | Creates HR user (ahmed.hr@company.com) |
| 0.2 | Register Candidate | Creates candidate user (mohamed.candidate@gmail.com) |
| 0.3 | Login as HR Manager | Logs in and stores cookie + sets `hrManagerId` |
| 0.4 | Login as Candidate | Logs in and stores cookie + sets `candidateId` |

### 3.2 Test Credentials

**HR Manager:**
- Email: `ahmed.hr@company.com`
- Password: `hrpass123`

**Candidate:**
- Email: `mohamed.candidate@gmail.com`
- Password: `candidate123`

### 3.3 Verify Variables Are Set
After running auth requests, click the **eye icon** (👁) next to environment dropdown to verify:
- `hrManagerId` should have a MongoDB ObjectId
- `candidateId` should have a MongoDB ObjectId

---

## Step 4: Test Each Endpoint Category

### 📝 4.1 REC-003: Job Templates

**Purpose**: HR Managers create standardized job description templates for consistent postings.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 1.1 | Create Job Template | POST | 201 Created |
| 1.2 | Get All Job Templates | GET | 200 OK |
| 1.3 | Get Template by ID | GET | 200 OK |
| 1.4 | Update Job Template | PATCH | 200 OK |
| 1.5 | Delete Job Template | DELETE | 204 No Content |
| 1.6 | Re-Create Template | POST | 201 Created |

**Auto-saved variable**: `templateId`

---

### 📝 4.2 REC-004: Hiring Process Stages

**Purpose**: Track candidates through defined stages with progress percentages.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 2.1 | Get All Hiring Stages | GET | 200 OK |
| 2.2 | Get Stage Progress - Screening | GET | 200 OK |
| 2.3 | Get Stage Progress - Interview | GET | 200 OK |

**Stages Available**:
- `screening` (25%)
- `department_interview` (50%)
- `hr_interview` (75%)
- `offer` (100%)

---

### 📝 4.3 REC-023: Job Requisitions & Publishing

**Purpose**: Create, preview, and publish job postings to careers page.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 3.1 | Get Available Positions | GET | 200 OK |
| 3.2 | Validate Department | GET | 200 OK |
| 3.3 | Create Job Requisition | POST | 201 Created |
| 3.4 | Get All Job Requisitions | GET | 200 OK |
| 3.5 | Get Job Requisition by ID | GET | 200 OK |
| 3.6 | Preview Job Posting | GET | 200 OK |
| 3.7 | Publish Job | POST | 201 Created |
| 3.8 | Get Published Jobs | GET | 200 OK |
| 3.9 | Update Job Requisition | PATCH | 200 OK |

**Auto-saved variables**: `jobRequisitionMongoId`, `requisitionId`

---

### 📝 4.4 REC-007: Candidate Applications

**Purpose**: Candidates upload CVs and apply for positions.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 4.1 | Create Application | POST | 201 Created |
| 4.2 | Get All Applications | GET | 200 OK |
| 4.3 | Get Applications by Requisition | GET | 200 OK |
| 4.4 | Get Applications by Candidate | GET | 200 OK |
| 4.5 | Get Application by ID | GET | 200 OK |
| 4.6 | Get Application Progress | GET | 200 OK |

**Auto-saved variable**: `applicationId`

---

### 📝 4.5 REC-008 & REC-017: Status Tracking

**Purpose**: Track candidates through hiring stages with real-time status updates.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 5.1 | Update Status (Screening) | PATCH | 200 OK |
| 5.2 | Update to Interview Stage | PATCH | 200 OK |
| 5.3 | Get Application History | GET | 200 OK |

**Application Statuses**:
- `submitted`
- `in_process`
- `offer`
- `hired`
- `rejected`

---

### 📝 4.6 REC-022: Rejection

**Purpose**: Send automated rejection notifications with templates.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 6.1 | Reject Application | POST | 201 Created |

---

### 📝 4.7 REC-010 & REC-021: Interviews

**Purpose**: Schedule interviews, manage panels, and coordinate availability.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 7.0 | Create New Application | POST | 201 Created |
| 7.1 | Schedule Interview | POST | 201 Created |
| 7.2 | Get All Interviews | GET | 200 OK |
| 7.3 | Get Interviews by Application | GET | 200 OK |
| 7.4 | Get Interview by ID | GET | 200 OK |
| 7.5 | Update Interview | PATCH | 200 OK |
| 7.6 | Assign Interview Panel | PATCH | 200 OK |
| 7.7 | Get Interviewer Status | GET | 200 OK |
| 7.8 | Complete Interview | POST | 201 Created |

**Interview Methods**: `video`, `onsite`, `phone`

**Auto-saved variable**: `interviewId`

---

### 📝 4.8 REC-011 & REC-020: Feedback & Scoring

**Purpose**: Submit structured feedback and scores for interviews.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 8.0 | Schedule New Interview | POST | 201 Created |
| 8.1 | Submit Interview Feedback | POST | 201 Created |
| 8.2 | Get Interview Feedback | GET | 200 OK |
| 8.3 | Get Average Interview Score | GET | 200 OK |

**Score Range**: 0-100

---

### 📝 4.9 REC-030: Referrals

**Purpose**: Tag candidates as referrals for priority processing.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 9.1 | Create Referral | POST | 201 Created |
| 9.2 | Get Referral Applications | GET | 200 OK |
| 9.3 | Get Referrals by Requisition | GET | 200 OK |
| 9.4 | Check Application Referral | GET | 200 OK |
| 9.5 | Get Referral by Candidate | GET | 200 OK |

**Auto-saved variable**: `referralId`

---

### 📝 4.10 REC-028: Consent Management

**Purpose**: GDPR-compliant consent for data processing and background checks.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 10.1 | Submit Consent | POST | 201 Created |
| 10.2 | Get Consent by Application | GET | 200 OK |
| 10.3 | Verify Consent | GET | 200 OK |
| 10.4 | Get Consents by Candidate | GET | 200 OK |

---

### 📝 4.11 REC-014: Offer Management & Approval

**Purpose**: Create offers with multi-level approval workflow.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 11.1 | Create Offer | POST | 201 Created |
| 11.2 | Get All Offers | GET | 200 OK |
| 11.3 | Get Offer by ID | GET | 200 OK |
| 11.4 | Get Offer by Application | GET | 200 OK |
| 11.5 | Update Offer | PATCH | 200 OK |
| 11.6 | Approve Offer | POST | 201 Created |
| 11.7 | Get Offer Approval Status | GET | 200 OK |

**Approval Statuses**: `pending`, `approved`, `rejected`

**Auto-saved variable**: `offerId`

---

### 📝 4.12 REC-018: E-Signed Offer Letters

**Purpose**: Electronic signature workflow for offer acceptance.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 12.1 | Respond to Offer (Accept) | POST | 201 Created |
| 12.2 | Sign Offer (Candidate) | POST | 201 Created |
| 12.3 | Sign Offer (HR) | POST | 201 Created |
| 12.4 | Get Signature Status | GET | 200 OK |

**Response Types**: `accepted`, `rejected`, `pending`
**Signer Roles**: `candidate`, `hr`, `manager`

---

### 📝 4.13 REC-029: Contracts & Onboarding Trigger

**Purpose**: Create contracts from signed offers to trigger onboarding.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 13.1 | Create Contract from Offer | POST | 201 Created |
| 13.2 | Get All Contracts | GET | 200 OK |
| 13.3 | Get Contract by ID | GET | 200 OK |
| 13.4 | Get Contract by Offer | GET | 200 OK |
| 13.5 | Close Job Requisition | POST | 201 Created |

**Auto-saved variable**: `contractId`

---

### 📝 4.14 REC-009: Recruitment Analytics

**Purpose**: Monitor recruitment progress and generate reports.

| # | Request | Method | Expected Status |
|---|---------|--------|-----------------|
| 14.1 | Get Progress by Requisition | GET | 200 OK |
| 14.2 | Get All Requisitions Progress | GET | 200 OK |

---

## User Story to Endpoint Mapping

| User Story | Description | Folder in Postman |
|------------|-------------|-------------------|
| REC-003 | Job description templates | 1. REC-003 Job Templates |
| REC-004 | Hiring process stages | 2. REC-004 Hiring Process Stages |
| REC-007 | CV upload & applications | 4. REC-007 Candidate Applications |
| REC-008 | Track candidates through stages | 5. REC-008 & REC-017 Status Tracking |
| REC-009 | Monitor recruitment progress | 14. REC-009 Recruitment Analytics |
| REC-010 | Schedule interviews | 7. REC-010 & REC-021 Interviews |
| REC-011 | Interview feedback/scoring | 8. REC-011 & REC-020 Feedback & Scoring |
| REC-014 | Manage job offers & approvals | 11. REC-014 Offer Management & Approval |
| REC-017 | Candidate status updates | 5. REC-008 & REC-017 Status Tracking |
| REC-018 | E-signed offer letters | 12. REC-018 E-Signed Offer Letters |
| REC-020 | Assessment & scoring forms | 8. REC-011 & REC-020 Feedback & Scoring |
| REC-021 | Interview panel coordination | 7. REC-010 & REC-021 Interviews |
| REC-022 | Rejection notifications | 6. REC-022 Rejection |
| REC-023 | Publish jobs to careers page | 3. REC-023 Job Requisitions & Publishing |
| REC-028 | Consent for data processing | 10. REC-028 Consent Management |
| REC-029 | Pre-boarding/contract trigger | 13. REC-029 Contracts & Onboarding Trigger |
| REC-030 | Tag referral candidates | 9. REC-030 Referrals |

---

## Troubleshooting Common Issues

### ❌ Error: "Cannot connect to server"
**Solution**: Make sure your NestJS server is running (`npm run start:dev`)

### ❌ Error: "401 Unauthorized"
**Solution**: 
1. Run the login request first (0.3 or 0.4)
2. Check cookies are stored (click "Cookies" under Send button)
3. Make sure you're using the same Postman session

### ❌ Error: "Variable not found"
**Solution**: 
1. Run the requests in order - previous requests set variables
2. Click the eye icon (👁) to check current variable values
3. Manually set variables if needed

### ❌ Error: "Invalid ObjectId"
**Solution**: 
1. The ID format must be a valid MongoDB ObjectId (24 hex characters)
2. Run the "Get All" requests first to populate IDs
3. Check that previous POST requests succeeded

### ❌ Error: "Validation failed"
**Solution**: 
1. Check the request body matches the required DTO format
2. Required fields are marked in the error message
3. Check enum values are valid (e.g., stage must be `screening`, `department_interview`, etc.)

### ❌ Tests fail but request works
**Solution**: 
1. Some tests expect specific status codes
2. If data already exists, you might get different responses
3. Review the response body for actual error messages

---

## Running the Full Test Suite

To run all tests automatically:

1. Click on the collection name **"Recruitment Complete API Tests"**
2. Click the **"Run"** button (play icon)
3. Select all folders
4. Click **"Run Recruitment Complete API Tests"**
5. Review the results summary

**Expected Result**: All tests should pass (green checkmarks)

---

## Environment Variables Reference

| Variable | Description | Set By |
|----------|-------------|--------|
| `baseUrl` | Server URL | Pre-configured |
| `hrManagerId` | HR Manager's MongoDB ID | Auth requests |
| `candidateId` | Candidate's MongoDB ID | Auth requests |
| `interviewerId` | Interviewer's ID (same as HR) | Auth requests |
| `approverId` | Approver's ID (same as HR) | Auth requests |
| `templateId` | Job Template ID | Template creation |
| `jobRequisitionMongoId` | Job Requisition ID | Job creation |
| `requisitionId` | Requisition string ID | Job creation |
| `applicationId` | Application ID | Application creation |
| `interviewId` | Interview ID | Interview scheduling |
| `offerId` | Offer ID | Offer creation |
| `contractId` | Contract ID | Contract creation |
| `referralId` | Referral ID | Referral creation |

---

## Complete Recruitment Flow (Happy Path)

For a complete end-to-end test, run requests in this order:

1. **Auth**: 0.1 → 0.2 → 0.3 → 0.4
2. **Setup**: 1.1 (create template) → 3.3 (create job) → 3.7 (publish)
3. **Apply**: 4.1 (create application)
4. **Consent**: 10.1 (submit consent)
5. **Screen**: 5.1 (update to screening) → 5.2 (update to interview)
6. **Interview**: 7.1 (schedule) → 8.1 (submit feedback)
7. **Offer**: 11.1 (create) → 11.6 (approve) → 12.1 (accept) → 12.2 (sign candidate) → 12.3 (sign HR)
8. **Contract**: 13.1 (create contract)
9. **Close**: 13.5 (close job)

This simulates a complete candidate journey from application to hire! 🎉
