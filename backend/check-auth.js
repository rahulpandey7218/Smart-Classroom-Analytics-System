require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const Assignment = require('./models/Assignment');
const Class = require('./models/Class');

async function main() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const email = 'student1@gmail.com';
  const user = await User.findOne({ email: new RegExp(`^${email}$`, 'i') }).lean();
  console.log('user', user && { id: user._id.toString(), email: user.email, role: user.role, isVerified: user.isVerified });
  if (user) {
    const student = await Student.findOne({ user: user._id }).lean();
    console.log('student', student && { id: student._id.toString(), rollNo: student.rollNo, department: student.department, semester: student.semester, class: student.class && student.class.toString() });
  }
  const assignments = await Assignment.find().lean();
  console.log('assignments', assignments.map(a => ({ id: a._id.toString(), title: a.title, class: a.class?.toString(), teacher: a.teacher?.toString(), dueDate: a.dueDate })));  
  await mongoose.disconnect();
}
main().catch(err => { console.error(err); process.exit(1); });
