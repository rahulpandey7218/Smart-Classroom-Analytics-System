
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');

async function run() {
  await connectDB();

  const users = await User.find({ role: 'student' });
  console.log(`Found ${users.length} student users`);

  for (let user of users) {
    const student = await Student.findOne({ user: user._id });
    console.log(`- ${user.email} (${user.name}): ${student ? 'Student profile exists' : '❌ NO STUDENT PROFILE'}`);
  }

  process.exit(0);
}

run().catch(console.error);
