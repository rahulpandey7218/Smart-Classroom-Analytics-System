require('dotenv').config();
const connectDB = require('../config/db');
const Student = require('../models/Student');
const Class = require('../models/Class');
const { ensureStudentClassAssignment, syncClassStudents } = require('../utils/classAssignment');

const run = async () => {
  await connectDB();

  const students = await Student.find();
  let assigned = 0;
  for (const student of students) {
    const before = student.class?.toString();
    await ensureStudentClassAssignment(student, { preferActiveSession: true, createIfMissing: true });
    if (!before && student.class) assigned += 1;
  }

  const classes = await Class.find();
  for (const cls of classes) {
    await syncClassStudents(cls._id);
  }

  const stillUnassigned = await Student.countDocuments({ $or: [{ class: { $exists: false } }, { class: null }] });
  console.log(`Class repair complete. Assigned ${assigned} student(s). Still unassigned: ${stillUnassigned}.`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
