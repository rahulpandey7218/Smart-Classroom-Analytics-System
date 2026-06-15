
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Student = require('../models/Student');

async function run() {
  await connectDB();
  
  console.log('=== Users with role student ===');
  const studentUsers = await User.find({ role: 'student' });
  console.log(`Total student users: ${studentUsers.length}`);
  
  for (const user of studentUsers) {
    const student = await Student.findOne({ user: user._id });
    console.log(`\n👤 User: ${user.name} [${user._id}]`);
    if (student) {
      console.log(`   ✅ Linked to Student: ${student.rollNo} [${student._id}]`);
    } else {
      console.log(`   ❌ No Student document linked!`);
    }
  }
  
  console.log('\n=== All Students ===');
  const students = await Student.find().populate('user');
  console.log(`Total Student docs: ${students.length}`);
  
  for (const student of students) {
    console.log(`\n🎓 Student: ${student.rollNo} [${student._id}]`);
    if (student.user) {
      console.log(`   ✅ Linked to User: ${student.user.name} [${student.user._id}]`);
    } else {
      console.log(`   ❌ No User linked!`);
    }
  }
  
  process.exit(0);
}

run().catch(console.error);
