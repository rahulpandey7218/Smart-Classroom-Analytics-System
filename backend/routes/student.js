const express = require('express');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Student = require('../models/Student');
const Assignment = require('../models/Assignment');
const Performance = require('../models/Performance');
const Class = require('../models/Class');
const { ensureStudentClassAssignment } = require('../utils/classAssignment');
const { requireStudentProfile } = require('../utils/studentHelpers');

const upload = multer({ storage: multer.memoryStorage() });
const uploadToCloudinary = (buffer, folder) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image', quality: 'auto', fetch_format: 'auto' }, (error, result) => {
    if (error) return reject(error);
    resolve(result);
  });
  stream.end(buffer);
});

// Submit assignment (auth only, student profile resolution handles the actual student identity)
router.post('/assignments/:id/submit', auth, async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res, { createIfMissingClass: true });
    if (!student) return;

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    if (assignment.status === 'closed') {
      return res.status(400).json({ message: 'This assignment is closed. Submissions are no longer accepted.' });
    }

    const studentSubmission = assignment.submissions.find((submission) => submission.student?.toString() === student._id.toString());
    const now = new Date();
    const deadlinePassed = assignment.dueDate && now > assignment.dueDate;

    if (!studentSubmission && deadlinePassed) {
      return res.status(400).json({ message: 'Assignment deadline has passed. You cannot submit after the due date.' });
    }

    if (studentSubmission) {
      if (!assignment.resubmissionAllowed) {
        return res.status(400).json({ message: 'Resubmissions are not allowed for this assignment.' });
      }
      if (assignment.resubmissionDeadline && now > assignment.resubmissionDeadline) {
        return res.status(400).json({ message: 'Resubmission deadline has passed.' });
      }
      if (deadlinePassed && !assignment.resubmissionDeadline) {
        return res.status(400).json({ message: 'Assignment deadline has passed and resubmission is closed.' });
      }
    }

    const fileUrl = req.body.fileUrl;
    if (!fileUrl) {
      return res.status(400).json({ message: 'Submission file URL is required' });
    }

    const status = studentSubmission ? 'resubmitted' : 'submitted';

    if (studentSubmission) {
      studentSubmission.fileUrl = fileUrl;
      studentSubmission.attachments = req.body.attachments || studentSubmission.attachments;
      studentSubmission.status = status;
      studentSubmission.attempt = (studentSubmission.attempt || 1) + 1;
      studentSubmission.updatedAt = now;
    } else {
      assignment.submissions.push({
        student: student._id,
        fileUrl,
        attachments: req.body.attachments || [],
        status,
        attempt: 1,
        submittedAt: now,
        updatedAt: now
      });
    }

    await assignment.save();
    res.json({ message: 'Assignment submitted', assignment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.use(auth, roleCheck(['student']));

// Get profile
router.get('/profile', async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res, { populate: { path: 'user', select: 'name email' } });
    if (!student) return;
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload student profile picture
router.post('/profile-picture', upload.single('picture'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file uploaded' });
    const student = await requireStudentProfile(req, res);
    if (!student) return;

    const result = await uploadToCloudinary(req.file.buffer, 'smart-classroom-profile-pics');
    student.profilePicUrl = result.secure_url;
    await student.save();
    res.json({ message: 'Profile picture uploaded successfully', profilePicUrl: student.profilePicUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res, { populate: { path: 'user', select: 'name email' }, createIfMissingClass: true, preferActiveSession: true });
    if (!student) return;

    const [performances, studentClass] = await Promise.all([
      Performance.find({ student: student._id }).lean(),
      Class.findById(student.class).select('_id name department semester section subjects').lean()
    ]);

    const assignments = student.class ? await Assignment.find({ class: student.class }).lean() : [];
    const completedAssignments = assignments.filter((assignment) => assignment.submissions?.some((submission) => submission.student?.toString() === student._id.toString())).length;
    const assignmentCompletion = assignments.length ? Number(((completedAssignments / assignments.length) * 100).toFixed(0)) : 0;

    const quizScores = performances.flatMap(p => p.quizMarks || []).map(q => q.maxMarks ? (q.marks / q.maxMarks) * 100 : 0);
    const assignmentScores = performances.flatMap(p => p.assignmentMarks || []).map(a => a.maxMarks ? (a.marks / a.maxMarks) * 100 : 0);
    const examScores = performances.flatMap(p => p.examMarks || []).map(e => e.maxMarks ? (e.marks / e.maxMarks) * 100 : 0);
    const allScores = [...quizScores, ...assignmentScores, ...examScores];
    const averageAcademicScore = allScores.length ? Number((allScores.reduce((sum, score) => sum + score, 0) / allScores.length).toFixed(0)) : 0;
    const averageEngagement = performances.length ? Number((performances.reduce((sum, perf) => sum + (perf.engagementScore || 0), 0) / performances.length).toFixed(0)) : 0;

    const healthScore = Math.round((student.attendancePercentage * 0.25) + (assignmentCompletion * 0.35) + (averageAcademicScore * 0.25) + (averageEngagement * 0.15));
    const healthLabel = healthScore >= 85 ? 'Excellent' : healthScore >= 70 ? 'Good' : healthScore >= 55 ? 'Average' : 'At Risk';
    const riskLevel = healthScore >= 80 ? 'Low Risk' : healthScore >= 60 ? 'Medium Risk' : 'High Risk';

    const subjectHeatmap = performances.map((perf) => {
      const quizAvg = perf.quizMarks?.length ? perf.quizMarks.reduce((sum, item) => sum + (item.maxMarks ? (item.marks / item.maxMarks) * 100 : 0), 0) / perf.quizMarks.length : 0;
      const assignmentAvg = perf.assignmentMarks?.length ? perf.assignmentMarks.reduce((sum, item) => sum + (item.maxMarks ? (item.marks / item.maxMarks) * 100 : 0), 0) / perf.assignmentMarks.length : 0;
      const examAvg = perf.examMarks?.length ? perf.examMarks.reduce((sum, item) => sum + (item.maxMarks ? (item.marks / item.maxMarks) * 100 : 0), 0) / perf.examMarks.length : 0;
      const validValues = [quizAvg, assignmentAvg, examAvg].filter(value => value > 0);
      const score = Number((validValues.reduce((sum, value) => sum + value, 0) / (validValues.length || 1)).toFixed(0));
      return {
        subject: perf.subject,
        score,
        level: score >= 80 ? 'strong' : score >= 60 ? 'average' : 'weak'
      };
    });

    const activityTrend = assignments.slice(0, 7).map((assignment) => {
      const studentSubmission = assignment.submissions?.find((submission) => submission.student?.toString?.() === student._id.toString());
      return {
        date: assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : new Date().toLocaleDateString(),
        completed: studentSubmission?.status ? 1 : 0,
        pending: studentSubmission?.status ? 0 : 1
      };
    });

    const timeline = [
      ...assignments.slice(0, 4).map((assignment) => ({
        date: new Date(assignment.dueDate).toLocaleDateString(),
        title: `Assignment due: ${assignment.title}`,
        detail: `${assignment.subject} • ${assignment.status || 'pending'}`
      })),
      ...performances.slice(0, 4).map((perf) => ({
        date: perf.updatedAt ? new Date(perf.updatedAt).toLocaleDateString() : new Date().toLocaleDateString(),
        title: `Performance update for ${perf.subject}`,
        detail: `Engagement score ${perf.engagementScore || 0}`
      }))
    ].slice(0, 8);

    const badges = [
      ...(assignmentCompletion >= 90 ? ['Assignment Champion'] : []),
      ...(averageEngagement >= 85 ? ['Fast Learner'] : []),
      ...(healthScore >= 90 ? ['Top Performer'] : []),
      ...(student.attendancePercentage >= 80 && assignmentCompletion >= 80 && averageEngagement >= 80 ? ['Consistency Master'] : [])
    ];

    const notifications = [];
    if (assignmentCompletion < 80) notifications.push({ type: 'Assignment Alert', message: 'Less than 80% assignment completion. Submit pending work soon.' });
    if (averageAcademicScore < 65) notifications.push({ type: 'Performance Alert', message: 'Academic performance is below average. Review your weak subjects.' });
    if (badges.length > 0) notifications.push({ type: 'Achievement Unlocked', message: `${badges[0]} badge earned.` });
    const upcomingAssignments = assignments.filter((assignment) => assignment.dueDate && new Date(assignment.dueDate) > new Date() && new Date(assignment.dueDate) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
    if (upcomingAssignments.length) notifications.push({ type: 'Deadline', message: `${upcomingAssignments.length} assignment(s) due within a week.` });

    const recommendations = [
      assignmentCompletion < 85 ? 'Finish pending assignments before the next deadline to improve your score.' : 'Assignment completion is strong. Maintain consistency.',
      averageAcademicScore < 70 ? 'Spend extra time on subjects where your quiz and exam scores are below average.' : 'Your academic score is good. Focus on review and practice.',
      averageEngagement < 75 ? 'Boost your participation by engaging with class activities and assignments.' : 'Your engagement is on track. Keep up the momentum.'
    ].slice(0, 4);

    res.json({
      profile: student,
      activityTrend,
      healthScore,
      healthLabel,
      riskLevel,
      assignmentCompletion,
      averageAcademicScore,
      averageEngagement,
      subjectHeatmap,
      timeline,
      badges,
      notifications,
      recommendations,
      classDetails: studentClass,
      assignments,
      classes: studentClass ? [studentClass] : []
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get assignments
router.get('/assignments', async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res, { createIfMissingClass: true });
    if (!student) return;

    let classIds = [];
    const studentClassId = student.class?._id || student.class;
    if (studentClassId) {
      classIds.push(studentClassId.toString());
    }

    if (!classIds.length) {
      const studentClass = await Class.findOne({ students: student._id }).select('_id');
      if (studentClass?._id) {
        classIds.push(studentClass._id.toString());
      }
    }

    if (student.department && student.semester != null) {
      const matchingClasses = await Class.find({
        department: new RegExp(`^${student.department.toString().trim()}$`, 'i'),
        semester: Number(student.semester)
      }).select('_id');
      classIds.push(...matchingClasses.map((cls) => cls._id.toString()));
    }

    classIds = [...new Set(classIds)];

    if (!classIds.length) {
      return res.json([]);
    }

    const assignments = await Assignment.find({ class: { $in: classIds } })
      .populate('teacher', 'employeeId')
      .populate('class', 'name department semester section')
      .populate({ path: 'submissions.student', populate: { path: 'user', select: 'name' } });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get performance
router.get('/performance', async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res);
    if (!student) return;
    const performance = await Performance.find({ student: student._id });
    res.json(performance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
