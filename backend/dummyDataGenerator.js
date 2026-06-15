const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const Class = require('./models/Class');
const Assignment = require('./models/Assignment');
const Attendance = require('./models/Attendance');
const Performance = require('./models/Performance');
const Notification = require('./models/Notification');
const { randomInt } = require('crypto');

dotenv.config();

const departments = ['BCA', 'MCA', 'B.Tech CSE', 'B.Tech IT', 'B.Tech ECE'];
const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Computer Science', 'Data Science', 'AI', 'Networks', 'Biology', 'Economics'];
const sections = ['A', 'B', 'C', 'D'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const firstNames = ['Aarav', 'Ananya', 'Rahul', 'Priya', 'Sofia', 'Yash', 'Mira', 'Dev', 'Nisha', 'Karan'];
const lastNames = ['Sharma', 'Verma', 'Patel', 'Kumar', 'Gupta', 'Reddy', 'Singh', 'Khan', 'Das', 'Nair'];
const statusOptions = ['present', 'absent', 'late'];
const SEED_PASSWORD = '123456789';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => arr.slice().sort(() => Math.random() - 0.5);

const createUsers = async () => {
  const admins = [];
  for (let i = 1; i <= 5; i += 1) {
    const email = `admin${i}@gmail.com`;
    const existing = await User.findOne({ email });
    if (existing) {
      admins.push(existing);
      continue;
    }
    const user = new User({ name: `Admin ${i}`, email, password: SEED_PASSWORD, role: 'admin', isVerified: true });
    await user.save();
    admins.push(user);
  }

  const teachers = [];
  for (let i = 1; i <= 30; i += 1) {
    const email = `teacher${i}@gmail.com`;
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ name: `${pick(firstNames)} ${pick(lastNames)}`, email, password: SEED_PASSWORD, role: 'teacher', isVerified: true });
      await user.save();
    }
    const existingTeacher = await Teacher.findOne({ user: user._id });
    if (existingTeacher) {
      teachers.push(existingTeacher);
      continue;
    }
    const department = pick(departments);
    const teacher = new Teacher({ user: user._id, employeeId: `TCHR${1000 + i}`, department, subjects: shuffle(subjects).slice(0, 3), phone: `98888${10000 + i}` });
    await teacher.save();
    teachers.push(teacher);
  }

  return { admins, teachers };
};

const createClasses = async (teachers) => {
  const classes = [];

  for (let i = 0; i < 20; i += 1) {
    const department = pick(departments);
    const semester = randomInt(1, 7);
    const section = pick(sections);
    const teacher = teachers[i % teachers.length];
    const classSubjects = shuffle(subjects).slice(0, 4);
    const schedule = days.slice(0, 4).map((day, idx) => ({ day, startTime: `0${8 + idx}:00`, endTime: `0${9 + idx}:45`, subject: classSubjects[idx] }));
    const name = `${department} ${semester} Sem - Section ${section}`;

    const cls = new Class({ name, department, semester, section, teacher: teacher._id, subjects: classSubjects, schedule, students: [] });
    await cls.save();
    classes.push(cls);
  }

  return classes;
};

const createStudents = async (classes) => {
  const students = [];
  for (let i = 1; i <= 200; i += 1) {
    const email = `student${i}@gmail.com`;
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ name: `${pick(firstNames)} ${pick(lastNames)}`, email, password: SEED_PASSWORD, role: 'student', isVerified: true });
      await user.save();
    }
    const classIndex = i % classes.length;
    const classId = classes[classIndex]._id;
    const attendancePercentage = Math.round(50 + Math.random() * 45);
    let student = await Student.findOne({ user: user._id });
    if (!student) {
      student = new Student({
        user: user._id,
        rollNo: `S${1000 + i}`,
        semester: classes[classIndex].semester,
        department: classes[classIndex].department,
        class: classId,
        attendancePercentage,
        parentEmail: `parent${i}@gmail.com`,
        phone: `98765${10000 + i}`,
        riskScore: Math.max(0, 100 - attendancePercentage),
        statusFlags: attendancePercentage < 75 ? ['attendance-risk'] : []
      });
      await student.save();
    }
    students.push(student);
    if (!classes[classIndex].students.some((studentId) => studentId.toString() === student._id.toString())) {
      classes[classIndex].students.push(student._id);
    }
  }

  await Promise.all(classes.map((cls) => cls.save()));
  return students;
};

const createAssignments = async (classes, teachers) => {
  const assignments = [];
  for (let i = 1; i <= 120; i += 1) {
    const cls = classes[i % classes.length];
    const teacher = teachers[i % teachers.length];
    const dueDate = new Date(Date.now() + randomInt(-5, 15) * 24 * 60 * 60 * 1000);
    const assignment = new Assignment({
      title: `Assignment ${i}: ${pick(['Research', 'Project', 'Quiz', 'Essay', 'Lab'])}`,
      description: `Complete the ${pick(['project', 'quiz', 'report', 'analysis'])} for ${pick(cls.subjects)}.`,
      subject: pick(cls.subjects),
      teacher: teacher._id,
      class: cls._id,
      dueDate,
      maxMarks: 100,
      status: 'published',
      submissions: []
    });

    const studentIds = shuffle(cls.students).slice(0, Math.min(cls.students.length, 10));
    assignment.submissions = studentIds.map((studentId, idx) => ({
      student: studentId,
      submittedAt: new Date(Date.now() - randomInt(1, 10) * 24 * 60 * 60 * 1000),
      status: idx % 4 === 0 ? 'late' : 'submitted',
      attempt: 1,
      marks: randomInt(50, 101),
      feedback: 'Auto-generated sample submission'
    }));

    await assignment.save();
    assignments.push(assignment);
  }

  return assignments;
};

const createPerformances = async (students) => {
  const performances = [];
  for (const student of students) {
    const perfSubjects = shuffle(subjects).slice(0, 3);
    for (const subject of perfSubjects) {
      const performance = new Performance({
        student: student._id,
        subject,
        quizMarks: [
          { title: 'Quiz 1', marks: randomInt(40, 76), maxMarks: 100, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
          { title: 'Quiz 2', marks: randomInt(40, 81), maxMarks: 100, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) }
        ],
        assignmentMarks: [
          { title: 'Assignment 1', marks: randomInt(45, 90), maxMarks: 100, date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) }
        ],
        examMarks: [
          { title: 'Midterm', marks: randomInt(45, 95), maxMarks: 100, date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) }
        ],
        engagementScore: randomInt(55, 96),
        overallGrade: ['A', 'B', 'C', 'D'][randomInt(0, 4)],
        weakAreas: perfSubjects.filter(() => Math.random() < 0.3),
        updatedAt: new Date()
      });
      await performance.save();
      performances.push(performance);
    }
  }
  return performances;
};

const createAttendanceRecords = async (students, classes) => {
  const attendanceRecords = [];
  for (let i = 0; i < 500; i += 1) {
    const student = pick(students);
    const cls = classes.find((c) => c._id.equals(student.class));
    if (!cls) continue;
    const teacher = cls.teacher;
    const subject = pick(cls.subjects);
    const date = new Date(Date.now() - randomInt(0, 30) * 24 * 60 * 60 * 1000);
    const attendance = new Attendance({
      student: student._id,
      teacher,
      date,
      subject,
      status: pick(statusOptions),
      class: cls._id,
      source: 'manual',
      recordedBy: teacher,
      checkedInAt: date,
      notes: 'Sample attendance record'
    });
    await attendance.save();
    attendanceRecords.push(attendance);
  }
  return attendanceRecords;
};

const createNotifications = async (admins, teachers, students) => {
  const notices = [];
  const messages = [
    { type: 'Attendance Alert', title: 'Attendance below target', message: 'Make sure you attend every live session this week.' },
    { type: 'Assignment Reminder', title: 'Assignment deadline coming up', message: 'Submit your pending homework before the due date.' },
    { type: 'System Update', title: 'Platform maintenance', message: 'New dashboard features are available after the next deploy.' },
    { type: 'Performance Alert', title: 'Review weak topics', message: 'Your latest assessment shows a need for additional practice.' }
  ];

  for (let i = 0; i < 200; i += 1) {
    const role = ['student', 'teacher', 'admin'][i % 3];
    const notice = new Notification({
      targetRole: role,
      type: messages[i % messages.length].type,
      title: messages[i % messages.length].title,
      message: messages[i % messages.length].message,
      channel: 'in-app',
      read: Math.random() < 0.35,
      createdAt: new Date(Date.now() - randomInt(0, 15) * 24 * 60 * 60 * 1000)
    });
    if (role === 'student') {
      notice.user = pick(students)._id;
    } else if (role === 'teacher') {
      notice.user = pick(teachers)._id;
    } else {
      notice.user = pick(admins)._id;
    }
    await notice.save();
    notices.push(notice);
  }

  return notices;
};

const run = async () => {
  await connectDB();
  const clearData = process.argv.includes('--clear');
  if (clearData) {
    console.log('Clearing existing test collections...');
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Teacher.deleteMany({}),
      Class.deleteMany({}),
      Assignment.deleteMany({}),
      Attendance.deleteMany({}),
      Performance.deleteMany({}),
      Notification.deleteMany({})
    ]);
  }

  const { admins, teachers } = await createUsers();
  const classes = await createClasses(teachers);
  const students = await createStudents(classes);
  await createAssignments(classes, teachers);
  await createPerformances(students);
  await createAttendanceRecords(students, classes);
  await createNotifications(admins, teachers, students);

  console.log('Dummy data generation complete:');
  console.log(`  admins: ${admins.length}`);
  console.log(`  teachers: ${teachers.length}`);
  console.log(`  classes: ${classes.length}`);
  console.log(`  students: ${students.length}`);
  console.log('  assignments: 120');
  console.log('  attendance entries: 500');
  console.log('  performance entries: approx. 600');
  console.log('  notifications: 200');
  console.log('Sample seeded login credentials:');
  console.log(`  Admin: admin1@gmail.com / ${SEED_PASSWORD}`);
  console.log(`  Teacher: teacher1@gmail.com / ${SEED_PASSWORD}`);
  console.log(`  Student: student1@gmail.com / ${SEED_PASSWORD}`);
  process.exit(0);
};

run().catch((err) => {
  console.error('Error generating dummy data:', err);
  process.exit(1);
});
