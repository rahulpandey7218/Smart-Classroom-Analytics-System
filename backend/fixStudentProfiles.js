
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');

async function run() {
  await connectDB();

  const users = await User.find({ role: 'student' });
  console.log(`Found ${users.length} student users`);

  let fixedCount = 0;

  for (let user of users) {
    let student = await Student.findOne({ user: user._id });
    if (!student) {
      console.log(`Creating Student profile for ${user.email}`);
      const rollNo = `S${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const semester = 1;
      const department = 'CSE';
      const section = 'A';

      student = new Student({
        user: user._id,
        rollNo,
        semester,
        department,
        section
      });

      await student.save();
      fixedCount++;
    }
  }

  console.log(`Fixed ${fixedCount} student profiles`);
  process.exit(0);
}

run().catch(console.error);
