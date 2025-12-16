// MongoDB script to check the user's role in employee_system_roles collection
// Run this in mongosh

use('hr_recruitment_system');

const employeeId = ObjectId('676000000000000000000002');

print('\n=== Checking User Roles ===');

// Check employee profile
const employee = db.employee_profiles.findOne({ _id: employeeId });
if (employee) {
  print('\nEmployee Profile:');
  print('  National ID:', employee.nationalId);
  print('  Employee Number:', employee.employeeNumber);
  print('  Status:', employee.status);
  print('  Access Profile ID:', employee.accessProfileId);
}

// Check system roles
print('\n=== System Roles ===');
const systemRole = db.employee_system_roles.findOne({ 
  employeeProfileId: employeeId 
});

if (systemRole) {
  print('Found system role:');
  print('  Role ID:', systemRole._id);
  print('  Roles:', JSON.stringify(systemRole.roles));
  print('  Is Active:', systemRole.isActive);
} else {
  print('❌ NO SYSTEM ROLE FOUND for employee:', employeeId);
  print('\nLet me check with string ID:');
  const systemRoleStr = db.employee_system_roles.findOne({ 
    employeeProfileId: employeeId.toString()
  });
  if (systemRoleStr) {
    print('Found with string ID:');
    print('  Roles:', JSON.stringify(systemRoleStr.roles));
  }
}

// Check candidate record
print('\n=== Candidate Record ===');
const candidate = db.candidates.findOne({ nationalId: '29901150012345' });
if (candidate) {
  print('Found candidate:');
  print('  Candidate Number:', candidate.candidateNumber);
  print('  Status:', candidate.status);
  print('  Access Profile ID:', candidate.accessProfileId);
}

print('\n=== Summary ===');
print('Employee Profile:', employee ? '✓' : '✗');
print('System Role:', systemRole ? '✓' : '✗');
print('Candidate:', candidate ? '✓' : '✗');
