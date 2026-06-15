require('dotenv').config();

const mongoose = require('mongoose');
const User = require('../src/models/User');

const approvedRoles = ['teacher', 'department', 'admin'];

const listApprovedUsers = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

  const users = await User.find({ role: { $in: approvedRoles } })
    .select('name email role isEmailVerified')
    .sort({ role: 1, email: 1 })
    .lean();

  if (!users.length) {
    console.log('No approved teacher, department, or admin users found.');
    return;
  }

  users.forEach((user) => {
    const status = user.isEmailVerified ? 'verified' : 'pending activation';
    console.log(`${user.role.padEnd(10)} ${status.padEnd(18)} ${user.email} (${user.name})`);
  });
};

listApprovedUsers()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
