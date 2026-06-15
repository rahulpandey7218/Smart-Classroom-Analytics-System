const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Performance = require('../models/Performance');
const Assignment = require('../models/Assignment');
const axios = require('axios');

// Dashboard analytics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const avgAttendance = await Student.aggregate([{ $group: { _id: null, avg: { $avg: '$attendancePercentage' } } }]);
    const weakStudents = await Student.find({ attendancePercentage: { $lt: 75 } }).populate('user', 'name');
    const recentAssignments = await Assignment.find().sort({ createdAt: -1 }).limit(5).populate('class', 'name');

    res.json({
      totalStudents,
      averageAttendance: avgAttendance[0]?.avg || 0,
      weakStudentsCount: weakStudents.length,
      weakStudents,
      recentAssignments
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Attendance trends
router.get('/attendance-trends', auth, async (req, res) => {
  try {
    const trends = await Attendance.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } }, total: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 30 }
    ]);
    res.json(trends);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Performance analysis
router.get('/performance', auth, async (req, res) => {
  try {
    const performances = await Performance.find().populate({ path: 'student', populate: { path: 'user', select: 'name' } });
    res.json(performances);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Weak students detection
router.get('/weak-students', auth, async (req, res) => {
  try {
    const weakStudents = await Student.find({ attendancePercentage: { $lt: 75 } })
      .populate('user', 'name email')
      .select('rollNo department attendancePercentage');
    res.json(weakStudents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Call Python analytics service
router.post('/predict', auth, async (req, res) => {
  try {
    const response = await axios.post(`${process.env.ANALYTICS_SERVICE_URL}/predict`, req.body);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: 'Analytics service error', error: err.message });
  }
});

module.exports = router;
