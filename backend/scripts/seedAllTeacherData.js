
require('dotenv').config();
const connectDB = require('../config/db');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const User = require('../models/User');

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'Data Science', 'AI', 'Networks'];

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Seed assignments for each teacher's classes
const seedAssignments = async (teacher, classes) => {
  const existingAssignmentsCount = await Assignment.countDocuments({ teacher: teacher._id });
  if (existingAssignmentsCount >= 5) {
    console.log(`Teacher ${teacher._id} already has ${existingAssignmentsCount} assignments, skipping`);
    return;
  }

  console.log(`Creating assignments for teacher ${teacher._id}...`);
  for (const cls of classes) {
    const numAssignments = Math.floor(Math.random() * 3) + 2; // 2-4 assignments per class
    for (let i = 0; i < numAssignments; i++) {
      const dueDate = new Date(Date.now() + (Math.floor(Math.random() * 14) + 1) * 24 * 60 * 60 * 1000);
      const assignment = new Assignment({
        title: `Assignment ${i + 1} - ${shuffleArray(SUBJECTS)[0]}`,
        description: `Complete the ${shuffleArray(['Homework', 'Project', 'Quiz', 'Lab Report'])[0]} for this subject.`,
        subject: shuffleArray(cls.subjects)[0],
        teacher: teacher._id,
        class: cls._id,
        dueDate,
        maxMarks: 100,
        status: 'published',
        submissions: []
      });
      await assignment.save();
    }
  }
};

// Seed students to classes
const seedStudentsToClasses = async (classes) => {
  const allStudents = await Student.find().populate('user');
  console.log(`Found ${allStudents.length} total students to assign`);
  
  for (const cls of classes) {
    // If class already has students, skip
    if (cls.students && cls.students.length >= 10) {
      console.log(`Class ${cls.name} already has ${cls.students.length} students, skipping`);
      continue;
    }

    // Assign random students to class
    const numStudentsToAdd = Math.floor(Math.random() * 15) + 10; // 10-25 students
    const selectedStudents = shuffleArray(allStudents).slice(0, numStudentsToAdd);
    
    cls.students = selectedStudents.map(s => s._id);
    await cls.save();
    console.log(`Added ${numStudentsToAdd} students to class ${cls.name}`);
  }
};

const run = async () => {
  await connectDB();
  console.log('Connected to MongoDB');

  const allTeachers = await Teacher.find();
  console.log(`Found ${allTeachers.length} teachers`);

  for (const teacher of allTeachers) {
    const teacherClasses = await Class.find({ teacher: teacher._id });
    console.log(`\nProcessing teacher (${teacher._id}) - ${teacherClasses.length} classes`);
    
    if (teacherClasses.length > 0) {
      await seedAssignments(teacher, teacherClasses);
      await seedStudentsToClasses(teacherClasses);
    }
  }

  console.log('\n✅ All teacher data seeded successfully!');
  process.exit(0);
};

run().catch(err => {
  console.error('❌ Error seeding data:', err);
  process.exit(1);
});
