const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Performance = require('../models/Performance');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const AllowedUser = require('../models/AllowedUser');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const { syncClassStudents } = require('../utils/classAssignment');

router.use(auth, roleCheck(['admin']));

// Dashboard Stats
router.get('/dashboard', async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalClasses, totalUsers] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      Class.countDocuments(),
      User.countDocuments()
    ]);

    const attendanceAgg = await Student.aggregate([
      { $group: { _id: null, averageAttendance: { $avg: '$attendancePercentage' } } }
    ]);

    const departmentPerformance = await Student.aggregate([
      { $group: { _id: '$department', averageAttendance: { $avg: '$attendancePercentage' }, count: { $sum: 1 } } },
      { $sort: { averageAttendance: -1 } }
    ]);

    const topDepartments = departmentPerformance.slice(0, 5).map((dept) => ({
      department: dept._id,
      attendance: Number(dept.averageAttendance.toFixed(1)),
      averageGrade: 0
    }));

    const allPerformances = await Performance.find().lean();
    const categoryCounts = allPerformances.reduce((acc, perf) => {
      const score = perf.overallScore || 0;
      if (score >= 85) acc.Excellent += 1;
      else if (score >= 70) acc.Good += 1;
      else acc.NeedsImprovement += 1;
      return acc;
    }, { Excellent: 0, Good: 0, NeedsImprovement: 0 });

    const performanceBreakdown = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));

    const lastFourMonths = Array.from({ length: 4 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - index);
      return { year: date.getFullYear(), month: date.getMonth() + 1 };
    }).reverse();

    const institutionTrend = await Promise.all(lastFourMonths.map(async ({ year, month }) => {
      const monthlyAttendance = await Attendance.countDocuments({
        date: {
          $gte: new Date(year, month - 1, 1),
          $lt: new Date(year, month, 1)
        }
      });
      return { quarter: `${year}-${month.toString().padStart(2, '0')}`, value: monthlyAttendance };
    }));

    const lowAttendanceDepartments = departmentPerformance.filter((dept) => dept.averageAttendance < 75).map((dept) => ({
      title: `${dept._id} attendance below 75%`,
      details: `${Math.round(dept.averageAttendance)}% average attendance across ${dept.count} students.`
    }));

    const teacherWorkload = await Promise.all((await Teacher.find().lean()).map(async (teacher) => {
      const teacherClasses = await Class.find({ teacher: teacher._id }).lean();
      const studentCount = teacherClasses.flatMap((cls) => cls.students || []).length;
      return { teacherId: teacher._id, studentCount, employeeId: teacher.employeeId };
    }));

    const overloadedTeacher = teacherWorkload.filter((item) => item.studentCount > 120);
    const totalProxyAttempts = await Attendance.countDocuments({ proxyGpsDetected: true });
    const repeatViolationData = await Attendance.aggregate([
      { $match: { proxyGpsDetected: true } },
      { $group: { _id: '$student', attempts: { $sum: 1 } } },
      { $sort: { attempts: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'students', localField: '_id', foreignField: '_id', as: 'student' } },
      { $unwind: '$student' },
      { $lookup: { from: 'users', localField: 'student.user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { studentId: '$_id', attempts: 1, rollNo: '$student.rollNo', name: '$user.name', email: '$user.email' } }
    ]);

    const issues = [
      ...lowAttendanceDepartments,
      ...overloadedTeacher.map((teacher) => ({
        title: `Teacher workload alert`,
        details: `Teacher ${teacher.employeeId} is assigned ${teacher.studentCount} students. Consider balancing class load.`
      }))
    ];

    res.json({
      totalStudents,
      totalTeachers,
      totalClasses,
      totalUsers,
      attendanceByDepartment: departmentPerformance.map((dept) => ({ department: dept._id, attendance: Number(dept.averageAttendance.toFixed(1)), students: dept.count })),
      topDepartments,
      performanceBreakdown,
      institutionTrend,
      totalProxyAttempts,
      repeatProxyViolations: repeatViolationData,
      issues
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all students
router.get('/students', async (req, res) => {
  try {
    const students = await Student.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all teachers
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await Teacher.find().populate('user', 'name email');
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create class
router.post('/classes', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.name) {
      payload.name = `${payload.department || 'Unknown'} ${payload.semester || ''} Sem - Section ${payload.section || 'A'}`.trim();
    }
    const cls = new Class(payload);
    await cls.save();
    const syncedClass = await syncClassStudents(cls._id);
    res.json(syncedClass || cls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all classes
router.get('/classes', async (req, res) => {
  try {
    const classes = await Class.find().populate('teacher', 'employeeId name').populate('students', 'rollNo attendancePercentage');
    res.json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get permitted departments
router.get('/departments', async (req, res) => {
  try {
    const departments = ['BCA', 'MCA', 'B.Tech CSE', 'B.Tech IT', 'B.Tech ECE', 'Others'];
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get distinct subjects
router.get('/subjects', async (req, res) => {
  try {
    const classSubjects = await Class.distinct('subjects');
    const assignmentSubjects = await Assignment.distinct('subject');
    const subjects = Array.from(new Set([...(classSubjects || []), ...(assignmentSubjects || [])])).filter(Boolean);
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Student.deleteOne({ user: req.params.id });
    await Teacher.deleteOne({ user: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manage allowed teacher/admin emails
router.get('/allowed-users', async (req, res) => {
  try {
    const allowedUsers = await AllowedUser.find().sort({ createdAt: -1 });
    res.json(allowedUsers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/allowed-users', async (req, res) => {
  try {
    const { email, role } = req.body;
    const allowedUser = new AllowedUser({ email, role, addedBy: req.user.id });
    await allowedUser.save();
    res.json(allowedUser);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already allowed for this role' });
    res.status(500).json({ message: err.message });
  }
});

router.delete('/allowed-users/:id', async (req, res) => {
  try {
    await AllowedUser.findByIdAndDelete(req.params.id);
    res.json({ message: 'Allowed user removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Parent narrative summary
router.get('/parent-summary/:studentId', async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId).populate('user', 'name email');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    const attendanceRecords = await Attendance.find({ student: student._id }).sort({ date: -1 });
    const assignments = await Assignment.find({ class: student.class }).lean();
    const performance = await Performance.find({ student: student._id }).lean();

    const total = attendanceRecords.length;
    const present = attendanceRecords.filter((a) => a.status === 'present').length;
    const attendanceRate = total ? Number(((present / total) * 100).toFixed(1)) : 0;
    const pendingAssignments = assignments.filter((assignment) => !assignment.submissions?.some((submission) => submission.student?.toString() === student._id.toString())).length;
    const averageScore = performance.length
      ? Number((performance.reduce((sum, perf) => sum + (perf.overallScore || 0), 0) / performance.length).toFixed(1))
      : 0;

    const narrative = [];
    narrative.push(`Student ${student.user.name} currently has an attendance rate of ${attendanceRate}%.`);
    if (attendanceRate < 75) narrative.push('Attendance is a concern and should be addressed with regular class participation.');
    else narrative.push('Attendance is stable and showing good consistency.');
    if (pendingAssignments > 0) narrative.push(`There are ${pendingAssignments} pending assignment(s). Ensure submissions are completed before the next deadline.`);
    if (averageScore < 65) narrative.push('Academic scores are below expectations; targeted support is recommended in weaker subjects.');
    else narrative.push('Academic performance is on track; maintain current study habits and review any low-scoring topics.');

    res.json({ student: { id: student._id, name: student.user.name, rollNo: student.rollNo, department: student.department }, attendanceRate, pendingAssignments, averageScore, narrative });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).populate('actor', 'name email');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Fix all student profiles
router.post('/fix-student-profiles', async (req, res) => {
  try {
    const users = await User.find({ role: 'student' });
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

    res.json({ fixedCount, totalStudents: users.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/debug-students', async (req, res) => {
  try {
    const users = await User.find({ role: 'student' });
    const students = await Student.find().populate('user');
    res.json({ users, students });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/reset-student-profiles', async (req, res) => {
  try {
    const users = await User.find({ role: 'student' });
    let updatedCount = 0;
    let createdCount = 0;

    for (let user of users) {
      let student = await Student.findOne({ user: user._id });
      if (!student) {
        student = new Student({
          user: user._id,
          rollNo: `R${Math.floor(Math.random() * 10000)}`,
          semester: 1,
          department: 'CSE',
          section: 'A'
        });
        await student.save();
        createdCount++;
      } else {
        updatedCount++;
      }
    }

    // Also check assignments
    const assignments = await Assignment.find();
    let submissionFixCount = 0;
    for (let assignment of assignments) {
      for (let submission of assignment.submissions) {
        if (submission.student) {
          const student = await Student.findById(submission.student);
          if (student) {
            await student.populate('user');
            submissionFixCount++;
          }
        }
      }
      await assignment.save();
    }

    res.json({
      message: 'Reset complete',
      created: createdCount,
      updated: updatedCount,
      submissionsChecked: submissionFixCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Export assignments CSV
router.get('/export/assignments', async (req, res) => {
  try {
    const assignments = await Assignment.find().populate('teacher', 'user').populate('class', 'name');
    const csvRows = ['Title,Subject,Class,Teacher,Due Date,Max Marks,Status,Submissions'];
    assignments.forEach((assignment) => {
      const teacherName = assignment.teacher?.user?.name || 'Unknown';
      const submissionsCount = assignment.submissions?.length || 0;
      csvRows.push(`"${assignment.title}","${assignment.subject}","${assignment.class?.name || ''}","${teacherName}","${assignment.dueDate?.toISOString() || ''}",${assignment.maxMarks},${assignment.status},${submissionsCount}`);
    });
    res.header('Content-Type', 'text/csv');
    res.attachment('assignments-export.csv');
    res.send(csvRows.join('\n'));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
