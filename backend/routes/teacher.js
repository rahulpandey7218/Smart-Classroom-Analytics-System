const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const Performance = require('../models/Performance');
const InterventionPlan = require('../models/InterventionPlan');
const Notification = require('../models/Notification');
const { createNotification } = require('../utils/notifications');
const { syncClassStudents } = require('../utils/classAssignment');

router.use(auth, roleCheck(['teacher']));

// Get teacher profile
router.get('/profile', async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id }).populate('user', 'name email');
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get teacher dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });

    const classes = await Class.find({ teacher: teacher._id })
      .populate({ path: 'students', populate: { path: 'user', select: 'name' } })
      .lean();

    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - 7);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();

    const classSummary = await Promise.all(classes.map(async (cls) => {
      const assignments = await Assignment.find({ class: cls._id }).lean();
      const studentIds = cls.students.map((student) => student._id);
      const avgAttendance = cls.students.length ? Number((cls.students.reduce((sum, student) => sum + (student.attendancePercentage || 0), 0) / cls.students.length).toFixed(0)) : 0;
      const totalAssignments = assignments.length;
      const totalSubmissions = assignments.reduce((sum, assignment) => sum + (assignment.submissions?.length || 0), 0);
      const completionRate = totalAssignments && studentIds.length ? Number(((totalSubmissions / (totalAssignments * studentIds.length)) * 100).toFixed(0)) : 0;
      const gradedSubmissions = assignments.flatMap((assignment) => assignment.submissions || []).filter((submission) => typeof submission.marks === 'number');
      const avgMarks = gradedSubmissions.length ? Number((gradedSubmissions.reduce((sum, sub) => sum + sub.marks, 0) / gradedSubmissions.length).toFixed(0)) : 0;
      const pendingReviewCount = assignments.flatMap((assignment) => assignment.submissions || []).filter((submission) => submission.status === 'submitted' && submission.marks == null).length;
      const overdueCount = assignments.filter((assignment) => assignment.dueDate && new Date(assignment.dueDate) < now).length;
      const performanceScore = Math.round((avgAttendance * 0.35) + (completionRate * 0.35) + (avgMarks * 0.3));
      return {
        id: cls._id,
        name: cls.name,
        department: cls.department,
        semester: cls.semester,
        section: cls.section,
        subjects: cls.subjects || [],
        totalStudents: cls.students.length,
        averageAttendance: avgAttendance,
        assignmentCompletion: completionRate,
        averageMarks: avgMarks,
        performanceScore,
        pendingReviewCount,
        overdueCount
      };
    }));

    const assignedSubjects = [...new Set(classes.flatMap((cls) => cls.subjects || []))];
    const todaySchedule = classes.flatMap((cls) => (cls.schedule || []).filter((item) => {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayName = days[new Date().getDay()];
      return item.day === todayName;
    }).map((item) => ({
      classId: cls._id,
      className: cls.name,
      subject: item.subject,
      startTime: item.startTime,
      endTime: item.endTime,
      section: cls.section
    })));

    const studentsAtRisk = await Student.find({ _id: { $in: classes.flatMap((cls) => cls.students.map((student) => student._id)) }, attendancePercentage: { $lt: 70 } })
      .populate('user', 'name email')
      .select('rollNo department attendancePercentage');

    const ranking = classes.flatMap((cls) => cls.students).map((student) => ({
      name: student.user?.name || 'Unknown',
      rollNo: student.rollNo,
      attendance: student.attendancePercentage || 0
    })).sort((a, b) => b.attendance - a.attendance).slice(0, 5);

    const pendingAssignmentReviews = classSummary.reduce((sum, cls) => sum + (cls.pendingReviewCount || 0), 0);
    const overdueAssignments = classSummary.reduce((sum, cls) => sum + (cls.overdueCount || 0), 0);

    const suggestions = [];
    if (studentsAtRisk.length > 0) {
      suggestions.push(`${studentsAtRisk.length} students need attention due to low performance or academic risk.`);
    }
    if (classSummary.some((cls) => cls.assignmentCompletion < 70)) {
      suggestions.push('Review assignment completion rates across classes with weak engagement.');
    }
    if (pendingAssignmentReviews > 0) {
      suggestions.push(`You have ${pendingAssignmentReviews} submissions pending review.`);
    }
    if (overdueAssignments > 0) {
      suggestions.push(`There are ${overdueAssignments} overdue assignments to follow up on.`);
    }
    if (!suggestions.length) {
      suggestions.push('Your teaching dashboard is stable. Continue focusing on student progress and consistency.');
    }

    const recentActivities = classSummary.slice(0, 5).map((cls) => ({
      date: new Date().toLocaleDateString(),
      title: `${cls.name} has ${cls.pendingReviewCount} pending reviews`,
      student: `${cls.assignmentCompletion}% assignment completion`,
      className: cls.name
    }));

    res.json({
      classes: classSummary,
      assignedSubjects,
      todaySchedule,
      pendingAssignmentReviews,
      overdueAssignments,
      studentsAtRisk,
      ranking,
      suggestions,
      recentActivities
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my classes
router.get('/classes', async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    const classes = await Class.find({ teacher: teacher._id }).populate('students', 'rollNo user attendancePercentage').lean();
    const classesWithCounts = await Promise.all(classes.map(async (cls) => {
      if (Array.isArray(cls.students) && cls.students.length > 0) {
        return cls;
      }
      const studentCount = await Student.countDocuments({ class: cls._id });
      return { ...cls, students: [], studentCount };
    }));
    res.json(classesWithCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get students in a class
router.get('/class-students/:classId', async (req, res) => {
  try {
    await syncClassStudents(req.params.classId);
    const cls = await Class.findById(req.params.classId).populate({
      path: 'students',
      populate: { path: 'user', select: 'name email' }
    });
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    res.json(cls.students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create assignment
router.post('/assignments', async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });
    if (!req.body.class) return res.status(400).json({ message: 'Class is required' });
    if (!req.body.title) return res.status(400).json({ message: 'Assignment title is required' });
    if (!req.body.subject) return res.status(400).json({ message: 'Assignment subject is required' });
    if (!req.body.dueDate) return res.status(400).json({ message: 'Assignment due date is required' });

    const assignment = new Assignment({ ...req.body, teacher: teacher._id });
    await assignment.save();

    // Populate assignment for notification
    await assignment.populate('teacher', 'user');
    await assignment.populate('class', 'students name');

    // Send real-time notifications to all students in the class
    const io = req.io;
    if (io && assignment.class?.students) {
      for (const student of assignment.class.students) {
        // Create notification
        const notification = new Notification({
          user: student.user,
          type: 'new-assignment',
          title: 'New Assignment!',
          message: `New assignment "${assignment.title}" has been posted for ${assignment.subject}.`,
          meta: { assignmentId: assignment._id, classId: assignment.class._id },
          channel: 'in-app'
        });
        await notification.save();

        // Emit socket event
        if (student.user) {
          io.to(`user-${student.user.toString()}`).emit('new-notification', notification);
          io.to(`user-${student.user.toString()}`).emit('new-assignment', assignment);
        }
      }
    }

    res.json(assignment);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    console.error('Error creating assignment:', err);
    res.status(500).json({ message: err.message });
  }
});

// Grade assignment
router.put('/assignments/:id/grade', async (req, res) => {
  try {
    const { studentId, marks, feedback } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    const sub = assignment.submissions.find(s => s.student.toString() === studentId);
    if (sub) {
      sub.marks = marks;
      sub.feedback = feedback;
      sub.status = 'graded';
      sub.gradedAt = new Date();
    }
    await assignment.save();
    const notification = await Student.findById(studentId).populate('user', 'email');
    if (notification?.user?.email) {
      await createNotification({
        userId: notification.user._id,
        type: 'Assignment Graded',
        title: 'Your assignment has been graded',
        message: `Your submission for ${assignment.title} has been graded. Feedback: ${feedback}`,
        channel: 'in-app'
      });
    }
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create intervention plan for a student
router.post('/interventions', async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    const { studentId, reasons, recommendedActions, notes } = req.body;
    const intervention = new InterventionPlan({
      student: studentId,
      createdBy: req.user.id,
      reasons,
      recommendedActions,
      notes,
      status: 'pending'
    });
    await intervention.save();
    await createNotification({
      userId: req.user.id,
      type: 'Intervention Created',
      title: 'Intervention plan created',
      message: `Intervention plan for student ${studentId} has been recorded.`,
      channel: 'in-app'
    });
    res.json(intervention);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get teacher interventions
router.get('/interventions', async (req, res) => {
  try {
    const interventions = await InterventionPlan.find({ createdBy: req.user.id }).populate('student', 'rollNo').sort({ createdAt: -1 });
    res.json(interventions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve an intervention
router.put('/interventions/:id/approve', async (req, res) => {
  try {
    const intervention = await InterventionPlan.findById(req.params.id);
    if (!intervention) return res.status(404).json({ message: 'Intervention not found' });
    intervention.status = 'approved';
    intervention.approvedBy = req.user.id;
    intervention.approvedAt = new Date();
    await intervention.save();
    res.json(intervention);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
