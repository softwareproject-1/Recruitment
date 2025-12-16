// MongoDB Script to update test account password with bcrypt hash
// Run this in mongosh: load('update-test-password.js')

use('hr_recruitment_system');

// The bcrypt hashed password for 'password123'
const hashedPassword = '$2b$10$XBSZMhNKPIeWFFvSYdiaa.SK6zldsn9R32wRnJehTb8M2yCkIWCkW';
const testNationalId = '29901150012345';

// Update the employee profile with hashed password
const result = db.employee_profiles.updateOne(
  { nationalId: testNationalId },
  { $set: { password: hashedPassword } }
);

print('\n=== Password Update Result ===');
print('Matched:', result.matchedCount);
print('Modified:', result.modifiedCount);

// Verify the update
const employee = db.employee_profiles.findOne({ nationalId: testNationalId });

if (employee) {
  print('\n=== Verification ===');
  print('National ID:', employee.nationalId);
  print('Employee Number:', employee.employeeNumber);
  print('Password (first 20 chars):', employee.password ? employee.password.substring(0, 20) + '...' : 'NOT SET');
  print('Status:', employee.status);
  print('\nTest account is ready! Use:');
  print('  National ID: 29901150012345');
  print('  Password: password123');
} else {
  print('\n❌ ERROR: Employee profile not found for National ID:', testNationalId);
  print('Please create the employee profile first.');
}
