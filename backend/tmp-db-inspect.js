require('dotenv').config();
const mongoose = require('mongoose');
const Assignment = require('./models/Assignment');
const Student = require('./models/Student');
const Class = require('./models/Class');
const Teacher = require('./models/Teacher');
async function main() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const assignmentClassIds = ['6a2d8eca3e4cfec2606b00bc','6a2d8eca3e4cfec2606b00c2'];
  const classes = await Class.find({ _id: { $in: assignmentClassIds } }).lean();
  const studentsInAssignmentClass = await Student.find({ class: '6a2d8eca3e4cfec2606b00bc' }).lean();
  const studentsInStudentClass = await Student.find({ class: '6a2d8eca3e4cfec2606b00c2' }).lean();
  console.log('classes', classes);
  console.log('studentsInAssignmentClass', studentsInAssignmentClass.map(s=>({id:s._id.toString(),rollNo:s.rollNo,department:s.department,semester:s.semester}))); 
  console.log('studentsInStudentClass', studentsInStudentClass.map(s=>({id:s._id.toString(),rollNo:s.rollNo,department:s.department,semester:s.semester}))); 
  await mongoose.disconnect();
}
main().catch(err=>{ console.error(err); process.exit(1); });
