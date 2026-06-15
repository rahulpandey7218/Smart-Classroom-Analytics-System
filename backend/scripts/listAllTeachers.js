
require('dotenv').config();
const connectDB = require('../config/db');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const User = require('../models/User');

const run = async () => {
  await connectDB();
  console.log('=== All Teacher Accounts ===');
  const allTeachers = await Teacher.find().populate('user');
  
  for (const teacher of allTeachers) {
    const classes = await Class.countDocuments({ teacher: teacher._id });
    const user = teacher.user;
    console.log(`
Email: ${user.email}
Password: 123456789
Classes: ${classes}
Name: ${user.name}
---`);
  }

  console.log('\nTotal teachers:', allTeachers.length);
  process.exit(0);
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});
