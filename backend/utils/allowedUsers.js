const AllowedUser = require('../models/AllowedUser');
const { allowedTeachers, allowedAdmins } = require('../config/allowedUsers');

const normalizeEmail = (email) => (email || '').trim().toLowerCase();

const isAllowedRoleEmail = async (role, email) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  if (role === 'teacher' && allowedTeachers.includes(normalized)) return true;
  if (role === 'admin' && allowedAdmins.includes(normalized)) return true;

  const dbRecord = await AllowedUser.findOne({ email: normalized, role, active: true });
  return !!dbRecord;
};

module.exports = { isAllowedRoleEmail };
