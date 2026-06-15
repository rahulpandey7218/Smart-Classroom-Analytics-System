
const dotenv = require('dotenv');
dotenv.config({ path: '.env' });
const connectDB = require('../config/db');
const User = require('../models/User');
const Teacher = require('../models/Teacher');

const run = async () => {
  await connectDB();
  const DEFAULT_PASS = '123456789';

  console.log('\n=== TEACHER CREDENTIALS ===');
  const teachers = await Teacher.find().populate('user').sort({ 'user.email': 1 });

  for (const t of teachers) {
    console.log(
      `Email: ${t.user.email} | Password: ${DEFAULT_PASS} | Name: ${t.user.name}`
    );
  }

  console.log('\n=== ADMIN CREDENTIALS ===');
  const adminUsers = await User.find({ role: 'admin' }).sort({ email: 1 });
  for (const a of adminUsers) {
    console.log(
      `Email: ${a.email} | Password: ${DEFAULT_PASS} | Name: ${a.name}`
    );
  }

  process.exit(0);
};

run();
