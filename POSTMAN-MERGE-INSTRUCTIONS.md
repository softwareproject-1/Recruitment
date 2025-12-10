# Postman Collection Merge Instructions

## Overview
The complete Postman collection has been split into 7 parts to avoid token length limits. Follow these instructions to merge them into a single importable collection.

## Files Created
1. `postman-collection-part1.json` - Collection structure, Job Templates, Candidates
2. `postman-collection-part2.json` - Job Requisitions, Applications
3. `postman-collection-part3.json` - Interviews, Interview Status
4. `postman-collection-part4.json` - Offers, Contracts
5. `postman-collection-part5.json` - Analytics, Onboarding Checklists, Documents
6. `postman-collection-part6.json` - Onboarding IT/Resources, Payroll, Training
7. `postman-collection-part7.json` - Offboarding Termination, Clearance, Access Revocation, Settlement

## How to Merge

### Option 1: Manual Merge (Recommended)
1. Open `postman-collection-part1.json` in a text editor
2. This file contains the complete collection structure with the first 2 sections
3. Locate the closing bracket `]` near the end of the file (before the final `}`)
4. Add a comma `,` after the last item
5. Copy the content from parts 2-7 (everything inside the outermost array, excluding the opening `{` and closing `}`)
6. Paste each part's content sequentially
7. Ensure proper JSON formatting with commas between sections
8. Close the array with `]` and close the object with `}`

### Option 2: Using PowerShell Script
Run this PowerShell command in the project directory:

```powershell
# Read part 1 (base structure)
$collection = Get-Content "postman-collection-part1.json" | ConvertFrom-Json

# Read parts 2-7 and add to items array
2..7 | ForEach-Object {
    $part = Get-Content "postman-collection-part$_.json" | ConvertFrom-Json
    $collection.item += $part
}

# Save complete collection
$collection | ConvertTo-Json -Depth 100 | Set-Content "HR-Recruitment-Complete.postman_collection.json"
```

## Structure Overview

### Phase 1: Recruitment Flow
1. **Job Templates** (7 endpoints) - Create and manage job templates
2. **Candidates** (6 endpoints) - Manage candidate profiles
3. **Job Requisitions** (8 endpoints) - Request and approve positions
4. **Applications** (11 endpoints) - Track candidate applications
5. **Interviews** (11 endpoints) - Schedule and conduct interviews
6. **Interview Status** (2 endpoints) - Update interview statuses
7. **Offers** (12 endpoints) - Create, approve, and send offers
8. **Contracts** (10 endpoints) - Generate and sign employment contracts
9. **Analytics** (6 endpoints) - Recruitment metrics and insights

### Phase 2: Onboarding Flow
10. **Onboarding - Checklists** (8 endpoints) - Manage onboarding tasks
11. **Onboarding - Tracker & Documents** (7 endpoints) - Track progress and documents
12. **Onboarding - IT & Resources** (6 endpoints) - Provision access and workspace
13. **Onboarding - Payroll & Training** (7 endpoints) - Setup payroll and training

### Phase 3: Offboarding Flow
14. **Offboarding - Termination** (6 endpoints) - Handle resignations and terminations
15. **Offboarding - Clearance** (4 endpoints) - Department clearance process
16. **Offboarding - Access & Settlement** (7 endpoints) - Revoke access and final settlement

## Collection Variables
The collection includes these variables that auto-populate during testing:
- `baseUrl` - API base URL (default: http://localhost:3000)
- `authToken` - Authentication token
- `candidateId` - Created candidate ID
- `jobTemplateId` - Created job template ID
- `jobRequisitionId` - Created job requisition ID
- `applicationId` - Created application ID
- `interviewId` - Created interview ID
- `offerId` - Created offer ID
- `contractId` - Created contract ID
- `onboardingId` - Created onboarding record ID
- `terminationId` - Created termination request ID

## Testing Workflow

### Complete E2E Flow
1. **Create Job Template** → Sets `{{jobTemplateId}}`
2. **Create Candidate** → Sets `{{candidateId}}`
3. **Create Job Requisition** → Sets `{{jobRequisitionId}}`
4. **Approve Job Requisition**
5. **Create Application** → Sets `{{applicationId}}`
6. **Screen Application**
7. **Shortlist Application**
8. **Schedule Interview** → Sets `{{interviewId}}`
9. **Submit Interview Feedback**
10. **Complete Interview**
11. **Create Offer** → Sets `{{offerId}}`
12. **Approve Offer**
13. **Send Offer to Candidate**
14. **Candidate Accept Offer**
15. **Create Contract** → Sets `{{contractId}}`
16. **Send Contract for Signature**
17. **Candidate Sign Contract**
18. **Employer Sign Contract**
19. **Activate Contract**
20. **Initialize Onboarding Checklist** → Sets `{{onboardingId}}`
21. **Provision IT Access**
22. **Reserve Workspace**
23. **Initiate Payroll Setup**
24. **Complete Onboarding**

### Offboarding Flow
1. **Submit Resignation** or **Initiate Termination** → Sets `{{terminationId}}`
2. **Review Termination**
3. **Initialize Clearance Checklist**
4. **Department Sign-offs** (IT, HR, Finance, Facilities)
5. **Revoke IT Access**
6. **Calculate Final Settlement**
7. **Process Final Settlement**
8. **Complete Offboarding**

## Import into Postman
1. Open Postman
2. Click "Import" button
3. Select the merged JSON file
4. The collection will be imported with all 100+ endpoints organized in folders
5. Set the `baseUrl` variable to your API URL
6. Start testing!

## Notes
- All test scripts automatically capture IDs for chaining requests
- Update variable values with real MongoDB IDs when testing with existing data
- Some endpoints require data from other subsystems (Performance, Leaves, Employee Profile)
- The collection follows the complete recruitment lifecycle from job posting to offboarding
