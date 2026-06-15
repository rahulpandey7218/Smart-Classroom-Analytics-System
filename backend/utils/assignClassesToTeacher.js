
const Class = require('../models/Class');
const Teacher = require('../models/Teacher');
const Assignment = require('../models/Assignment');
const Student = require('../models/Student');

const DEPARTMENTS = ['BCA', 'MCA', 'B.Tech CSE', 'B.Tech IT', 'B.Tech ECE'];
const SECTIONS = ['A', 'B', 'C', 'D'];
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'Data Science', 'AI', 'Networks'];

// Helper to shuffle array
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Generate a class name
const generateClassName = (department, semester, section) => {
  return `${department} ${semester} Sem - Section ${section}`;
};

// Generate schedule for a class
const generateSchedule = (subjects) => {
  const scheduleDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const timeSlots = [
    { startTime: '09:00', endTime: '09:45' },
    { startTime: '10:00', endTime: '10:45' },
    { startTime: '11:00', endTime: '11:45' },
    { startTime: '12:00', endTime: '12:45' }
  ];
  
  return scheduleDays.map((day, idx) => ({
    day,
    ...timeSlots[idx % timeSlots.length],
    subject: subjects[idx % subjects.length]
  }));
};

// Create assignments for a teacher's classes
const createAssignments = async (teacher, classes) => {
  console.log('Creating assignments for new teacher...');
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

// Assign students to new classes
const assignStudentsToClasses = async (classes) => {
  const allStudents = await Student.find();
  console.log(`Found ${allStudents.length} students to assign`);
  
  for (const cls of classes) {
    const numStudentsToAdd = Math.floor(Math.random() * 15) + 10; // 10-25 students
    const selectedStudents = shuffleArray(allStudents).slice(0, numStudentsToAdd);
    
    cls.students = selectedStudents.map(s => s._id);
    await cls.save();
    console.log(`Added ${numStudentsToAdd} students to class ${cls.name}`);
  }
};

// Assign EXACTLY 5 classes to a teacher
const assignClassesToTeacher = async (teacherId, teacherDepartment = DEPARTMENTS[0]) => {
  try {
    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      throw new Error('Teacher not found');
    }

    // First, check how many classes the teacher already has
    const existingClassesCount = await Class.countDocuments({ teacher: teacher._id });
    if (existingClassesCount >= 5) {
      console.log(`Teacher ${teacher._id} already has ${existingClassesCount} classes, skipping`);
      return [];
    }

    // Calculate how many more classes we need to create to reach exactly 5
    const numClassesToCreate = 5 - existingClassesCount;
    const createdClasses = [];

    for (let i = 0; i < numClassesToCreate; i++) {
      // Pick random department, semester, section
      const department = teacherDepartment || DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
      const semester = Math.floor(Math.random() * 6) + 1; // 1-6
      const section = SECTIONS[Math.floor(Math.random() * SECTIONS.length)];
      
      // Pick random subjects
      const classSubjects = shuffleArray(SUBJECTS).slice(0, 4);

      // Create class
      const newClass = new Class({
        name: generateClassName(department, semester, section),
        department,
        semester,
        section,
        teacher: teacher._id,
        subjects: classSubjects,
        schedule: generateSchedule(classSubjects),
        students: []
      });

      await newClass.save();
      createdClasses.push(newClass);
      console.log(`Created and assigned class: ${newClass.name} to teacher ${teacher._id}`);
    }

    // Update teacher's subjects if not set
    if (!teacher.subjects || teacher.subjects.length === 0) {
      teacher.subjects = shuffleArray(SUBJECTS).slice(0, 3);
      await teacher.save();
    }

    // Now create assignments and assign students
    await createAssignments(teacher, createdClasses);
    await assignStudentsToClasses(createdClasses);

    return createdClasses;
  } catch (error) {
    console.error('Error assigning classes to teacher:', error);
    throw error;
  }
};

// Assign classes to all existing teachers who don't have enough
const assignClassesToAllTeachers = async () => {
  try {
    const allTeachers = await Teacher.find();
    console.log(`Found ${allTeachers.length} teachers`);

    for (const teacher of allTeachers) {
      await assignClassesToTeacher(teacher._id, teacher.department);
    }

    console.log('All teachers assigned classes successfully');
  } catch (error) {
    console.error('Error assigning classes to all teachers:', error);
  }
};

module.exports = {
  assignClassesToTeacher,
  assignClassesToAllTeachers
};
