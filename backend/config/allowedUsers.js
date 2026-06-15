// Each role checks its own whitelist. An email may appear in both lists without conflict,
// but teacher and admin signup/login routes remain role-specific.
const allowedTeachers = [
  'anitapandey7218@gmail.com',
  'gehu.rahulpandey.d2@gmail.com',
  'pandeyrahul7218@gmail.com',
  'woman@gmail.com'
];

const allowedAdmins = [
  'gp6004938@gmail.com',
  'admin2@school.edu',

];

const isAllowedRoleEmail = (role, email) => {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();

  if (role === 'teacher') {
    return allowedTeachers.includes(normalized);
  }
  if (role === 'admin') {
    return allowedAdmins.includes(normalized);
  }
  return true;
};

module.exports = {
  allowedTeachers,
  allowedAdmins,
  isAllowedRoleEmail
};
