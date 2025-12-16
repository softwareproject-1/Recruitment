// Complete fix script for test candidate onboarding access
// Run in mongosh: load('fix-candidate-access.js')

use('hr_recruitment_system');

const testNationalId = '29901150012345';
const employeeId = ObjectId('676000000000000000000002');
const roleId = ObjectId('676000000000000000000003');

print('\n========================================');
print('FIXING CANDIDATE ONBOARDING ACCESS');
print('========================================\n');

// Step 1: Ensure employee profile exists with correct password
print('Step 1: Updating Employee Profile...');
const employeeResult = db.employee_profiles.updateOne(
  { _id: employeeId },
  {
    $set: {
      nationalId: testNationalId,
      password: '$2b$10$XBSZMhNKPIeWFFvSYdiaa.SK6zldsn9R32wRnJehTb8M2yCkIWCkW',
      status: 'ACTIVE',
      employeeNumber: 'EMP-TEST-001',
      accessProfileId: roleId
    }
  },
  { upsert: true }
);
print('  Matched:', employeeResult.matchedCount);
print('  Modified:', employeeResult.modifiedCount);
print('  Upserted:', employeeResult.upsertedCount);

// Step 2: Ensure system role exists with JOB_CANDIDATE role
print('\nStep 2: Updating System Roles...');
const roleResult = db.employee_system_roles.updateOne(
  { _id: roleId },
  {
    $set: {
      employeeProfileId: employeeId,
      roles: ['Job Candidate'],
      permissions: [],
      isActive: true,
      updatedAt: new Date()
    },
    $setOnInsert: {
      createdAt: new Date()
    }
  },
  { upsert: true }
);
print('  Matched:', roleResult.matchedCount);
print('  Modified:', roleResult.modifiedCount);
print('  Upserted:', roleResult.upsertedCount);

// Step 3: Ensure candidate record exists
print('\nStep 3: Updating Candidate Record...');
const candidateResult = db.candidates.updateOne(
  { nationalId: testNationalId },
  {
    $set: {
      status: 'HIRED',
      accessProfileId: roleId,
      updatedAt: new Date()
    },
    $setOnInsert: {
      candidateNumber: 'CAND-TEST-001',
      firstName: 'Ahmed',
      middleName: 'Hassan',
      lastName: 'Ibrahim',
      fullName: 'Ahmed Hassan Ibrahim',
      nationalId: testNationalId,
      personalEmail: 'ahmed.newhire@gmail.com',
      mobilePhone: '+201234567890',
      dateOfBirth: new Date('1999-01-15'),
      applicationDate: new Date(),
      createdAt: new Date()
    }
  },
  { upsert: true }
);
print('  Matched:', candidateResult.matchedCount);
print('  Modified:', candidateResult.modifiedCount);
print('  Upserted:', candidateResult.upsertedCount);

// Step 4: Verify everything
print('\n========================================');
print('VERIFICATION');
print('========================================\n');

const employee = db.employee_profiles.findOne({ _id: employeeId });
const systemRole = db.employee_system_roles.findOne({ _id: roleId });
const candidate = db.candidates.findOne({ nationalId: testNationalId });

print('Employee Profile:');
print('  ✓ National ID:', employee?.nationalId);
print('  ✓ Status:', employee?.status);
print('  ✓ Password:', employee?.password ? 'Set (bcrypt)' : '✗ NOT SET');
print('  ✓ Access Profile ID:', employee?.accessProfileId);

print('\nSystem Role:');
print('  ✓ Roles:', JSON.stringify(systemRole?.roles));
print('  ✓ Is Active:', systemRole?.isActive);
print('  ✓ Employee Profile ID:', systemRole?.employeeProfileId);

print('\nCandidate:');
print('  ✓ Candidate Number:', candidate?.candidateNumber);
print('  ✓ Status:', candidate?.status);

print('\n========================================');
print('LOGIN CREDENTIALS');
print('========================================');
print('National ID: 29901150012345');
print('Password: password123');
print('Role: Job Candidate');
print('\n✓ Setup Complete!');
print('========================================\n');
