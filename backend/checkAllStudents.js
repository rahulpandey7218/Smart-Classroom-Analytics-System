
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');

async function run() {
  try {
    await connectDB();
    console.log('Connected to DB');

    const users = await User.find({ role: 'student' });
    console.log('\n===== Student Users =====');
    users.forEach(u => console.log(`- ID: ${u._id}, Name: ${u.name}, Email: ${u.email}`));

    const students = await Student.find().populate('user');
    console.log('\n===== Student Profiles =====');
    students.forEach(s => console.log(`- ID: ${s._id}, UserID: ${s.user?._id}, UserName: ${s.user?.name}, RollNo: ${s.rollNo}`));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
