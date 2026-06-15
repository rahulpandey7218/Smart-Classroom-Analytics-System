
require('dotenv').config();
const connectDB = require('../config/db');
const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');

async function run() {
  await connectDB();
  
  console.log('=== Assignments with Submissions ===');
  
  const assignments = await Assignment.find().populate('teacher').populate('class');
  
  for (const assignment of assignments) {
    console.log(`\n📝 Assignment: ${assignment.title} (${assignment._id})`);
    console.log(`   Submissions count: ${assignment.submissions?.length || 0}`);
    
    if (assignment.submissions?.length > 0) {
      for (const submission of assignment.submissions) {
        console.log(`   🔹 Submission ID: ${submission._id}`);
        console.log(`      Student ID: ${submission.student}`);
        
        const student = await Student.findById(submission.student);
        if (student) {
          console.log(`      Student Name: ${student.name}`);
          console.log(`      Student Roll No: ${student.rollNo}`);
        } else {
          console.log(`      ❌ Student not found in Student collection!`);
        }
        
        console.log('      ---');
      }
    }
  }
  
  console.log('\n=== All Students ===');
  const students = await Student.find();
  console.log(`Total students: ${students.length}`);
  students.forEach(s => console.log(`  - ${s.name} (${s.rollNo}) [${s._id}]`));
  
  process.exit(0);
}

run().catch(console.error);
