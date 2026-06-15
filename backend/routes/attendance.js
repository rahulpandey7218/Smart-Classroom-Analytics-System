const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const LiveSession = require('../models/LiveSession');
const AuditLog = require('../models/AuditLog');
const { createNotification } = require('../utils/notifications');
const { ensureStudentClassAssignment, syncClassStudents } = require('../utils/classAssignment');
const { requireStudentProfile } = require('../utils/studentHelpers');

const createAudit = async ({ entityType, entityId, action, actor, before, after, reason }) => {
  const audit = new AuditLog({ entityType, entityId, action, actor, before, after, reason });
  return audit.save();
};

const generateSessionPin = () => Math.floor(100000 + Math.random() * 900000).toString();
const generateQrToken = () => crypto.randomBytes(12).toString('hex');

const distanceBetween = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const refreshStudentAttendance = async (studentId) => {
  const total = await Attendance.countDocuments({ student: studentId });
  const present = await Attendance.countDocuments({ student: studentId, status: 'present' });
  const percentage = total > 0 ? (present / total) * 100 : 0;
  await Student.findByIdAndUpdate(studentId, { attendancePercentage: percentage });
};

// Mark attendance (Teacher only)
router.post('/mark', auth, roleCheck(['teacher']), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    const { attendanceList, subject, date, classId, notes } = req.body;
    const records = [];
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    for (const item of attendanceList) {
      const existing = await Attendance.findOne({
        student: item.studentId,
        date: { $gte: dayStart, $lt: dayEnd },
        subject,
        class: classId
      });
      const before = existing ? existing.toObject() : null;
      const status = item.status || 'absent';
      let record;

      if (existing) {
        existing.status = status;
        existing.notes = notes || existing.notes;
        existing.recordedBy = req.user.id;
        existing.source = 'manual';
        existing.checkedInAt = existing.checkedInAt || new Date();
        await existing.save();
        record = existing;
        await createAudit({
          entityType: 'Attendance',
          entityId: existing._id,
          action: 'updated',
          actor: req.user.id,
          before,
          after: existing.toObject(),
          reason: notes || 'Manual attendance update'
        });
      } else {
        record = new Attendance({
          student: item.studentId,
          teacher: teacher._id,
          date: dayStart,
          subject,
          status,
          class: classId,
          source: 'manual',
          recordedBy: req.user.id,
          notes
        });
        await record.save();
        await createAudit({
          entityType: 'Attendance',
          entityId: record._id,
          action: 'created',
          actor: req.user.id,
          before: null,
          after: record.toObject(),
          reason: notes || 'Manual attendance entry'
        });
      }

      records.push(record);
      await refreshStudentAttendance(item.studentId);
    }

    res.json({ message: 'Attendance processed', records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start a live attendance session
router.post('/sessions/start', auth, roleCheck(['teacher']), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    const { classId, subject, durationMinutes = 45, notes, teacherLocation, allowedRadiusMeters = 150 } = req.body;
    if (!teacherLocation || typeof teacherLocation.latitude !== 'number' || typeof teacherLocation.longitude !== 'number') {
      return res.status(400).json({ message: 'Teacher location is required to start a secure session.' });
    }
    if (teacherLocation.accuracy > 150) {
      return res.status(400).json({ message: 'Please provide a more accurate teacher location before starting the session.' });
    }
    await syncClassStudents(classId);

    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + durationMinutes * 60 * 1000);
    const session = new LiveSession({
      teacher: teacher._id,
      class: classId,
      subject,
      durationMinutes,
      startedAt,
      endsAt,
      sessionPin: generateSessionPin(),
      qrToken: generateQrToken(),
      teacherLocation,
      allowedRadiusMeters,
      notes
    });
    await session.save();
    await createAudit({
      entityType: 'LiveSession',
      entityId: session._id,
      action: 'created',
      actor: req.user.id,
      before: null,
      after: session.toObject(),
      reason: 'Live attendance session started'
    });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Close live session
router.put('/sessions/:id/close', auth, roleCheck(['teacher']), async (req, res) => {
  try {
    const session = await LiveSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    session.status = 'closed';
    session.endsAt = new Date();
    await session.save();
    await createAudit({
      entityType: 'LiveSession',
      entityId: session._id,
      action: 'closed',
      actor: req.user.id,
      before: null,
      after: session.toObject(),
      reason: 'Live attendance session ended'
    });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Student check-in via session PIN or QR token
router.post('/sessions/:id/checkin', auth, roleCheck(['student']), async (req, res) => {
  try {
    const student = await requireStudentProfile(req, res, { populate: { path: 'user', select: 'name email' } });
    if (!student) return;

    const session = await LiveSession.findById(req.params.id);
    if (!session || session.status !== 'active' || new Date() > session.endsAt) {
      return res.status(400).json({ message: 'Session is not active or has ended' });
    }

    await ensureStudentClassAssignment(student, { preferActiveSession: true, createIfMissing: true });

    if (!student.class) {
      student.class = session.class;
      await student.save();
    }

    if (student.class.toString() !== session.class.toString()) {
      return res.status(403).json({ message: 'Student is not enrolled in the selected session class.' });
    }

    const { pin, qrToken, latitude, longitude, accuracy, deviceInfo, mockLocationDetected } = req.body;
    const source = pin === session.sessionPin ? 'pin' : qrToken === session.qrToken ? 'qr' : null;
    if (!source) return res.status(400).json({ message: 'Invalid attendance PIN or QR token.' });

    const existing = await Attendance.findOne({ student: student._id, session: session._id });
    if (existing) return res.status(200).json({ message: 'Already checked in', attendance: existing });

    const locationProvided = typeof latitude === 'number' && typeof longitude === 'number';
    const distance = locationProvided && session.teacherLocation ? distanceBetween(latitude, longitude, session.teacherLocation.latitude, session.teacherLocation.longitude) : Infinity;
    const withinZone = session.teacherLocation ? distance <= (session.allowedRadiusMeters || 150) : false;
    const lowAccuracy = accuracy && accuracy > 150;
    const locationSuspicious = Boolean(mockLocationDetected) || !locationProvided || lowAccuracy || !withinZone;

    const attendance = new Attendance({
      student: student._id,
      teacher: session.teacher,
      date: session.startedAt,
      subject: session.subject,
      status: locationSuspicious ? 'proxy-detected' : 'present',
      class: session.class,
      session: session._id,
      source,
      recordedBy: req.user.id,
      checkedInAt: new Date(),
      location: locationProvided ? { latitude, longitude, accuracy } : undefined,
      deviceInfo: deviceInfo || req.headers['user-agent'] || 'Unknown',
      mockLocationDetected: Boolean(mockLocationDetected),
      proxyGpsDetected: locationSuspicious,
      proxyReason: locationSuspicious ? (mockLocationDetected ? 'Mock location detected' : (!locationProvided ? 'Location not provided' : lowAccuracy ? 'Location accuracy too low' : `Location outside classroom zone (${distance.toFixed(1)}m away)`)) : undefined,
      notes: locationSuspicious ? 'Proxy GPS or invalid location detected' : 'Live session check-in'
    });
    await attendance.save();
    await refreshStudentAttendance(student._id);
    await createAudit({
      entityType: 'Attendance',
      entityId: attendance._id,
      action: 'created',
      actor: req.user.id,
      before: null,
      after: attendance.toObject(),
      reason: locationSuspicious ? 'Proxy GPS / location validation failure' : 'Live session check in'
    });

    if (locationSuspicious) {
      const teacher = await Teacher.findById(session.teacher).populate('user', 'email name');
      const alertMessage = `${student.user?.name || 'Student'} (${student.rollNo}) attempted check-in at ${new Date().toLocaleString()} from coordinates ${latitude}, ${longitude}. Detected: ${attendance.proxyReason || 'none'}.`;
      await createNotification({
        userId: teacher?.user?._id,
        type: 'Proxy GPS Attendance Alert',
        title: 'Suspicious Attendance Attempt',
        message: alertMessage,
        channel: 'in-app'
      });
      await createNotification({
        targetRole: 'admin',
        type: 'Proxy GPS Attendance Alert',
        title: 'Suspicious Attendance Attempt',
        message: alertMessage,
        channel: 'in-app'
      });

      return res.status(403).json({
        message: 'Attendance Rejected. Mock GPS or Proxy Location has been detected on your device. Attendance can only be marked using your actual physical location within the classroom.',
        attendance
      });
    }

    session.participants.push({ student: student._id, checkedInAt: attendance.checkedInAt, source });
    await session.save();

    await createNotification({
      userId: req.user.id,
      type: 'Attendance Confirmation',
      title: 'Live attendance confirmed',
      message: `You have checked in to ${session.subject} via ${source.toUpperCase()}.`,
      channel: 'in-app'
    });

    res.json({ message: 'Check-in successful', attendance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get live sessions for teacher/class
router.get('/sessions', auth, async (req, res) => {
  try {
    const [teacher, student] = await Promise.all([
      Teacher.findOne({ user: req.user.id }),
      Student.findOne({ user: req.user.id })
    ]);

    if (student) {
      await ensureStudentClassAssignment(student, { preferActiveSession: true, createIfMissing: true });

      if (!student.class) {
        const activeSessions = await LiveSession.find({ status: 'active', endsAt: { $gt: new Date() } })
          .populate('class', 'name department semester')
          .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } });

        const matchingSessions = activeSessions.filter((session) => {
          return session.class
            && session.class.department?.toString().trim().toLowerCase() === student.department?.toString().trim().toLowerCase()
            && Number(session.class.semester) === Number(student.semester);
        });

        if (matchingSessions.length) return res.json(matchingSessions);
        return res.status(400).json({ message: 'No class is available for your department and semester yet. Ask your teacher/admin to create the class once.' });
      }

      const sessions = await LiveSession.find({ class: student.class })
        .populate('class', 'name')
        .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } });
      return res.json(sessions);
    }

    if (teacher) {
      const sessions = await LiveSession.find({ teacher: teacher._id }).populate('class', 'name');
      return res.json(sessions);
    }

    res.json([]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get attendance by class and date
router.get('/class/:classId', auth, async (req, res) => {
  try {
    const { date } = req.query;
    const query = { class: req.params.classId };
    if (date) query.date = { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) };
    const attendance = await Attendance.find(query)
      .populate('student', 'rollNo user')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } });
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get attendance report for a student
router.get('/report/:studentId', auth, async (req, res) => {
  try {
    const attendance = await Attendance.find({ student: req.params.studentId }).sort({ date: -1 });
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present').length;
    const absent = attendance.filter(a => a.status === 'absent').length;
    const late = attendance.filter(a => a.status === 'late').length;
    const proxyDetected = attendance.filter(a => a.status === 'proxy-detected').length;
    res.json({
      total,
      present,
      absent,
      late,
      proxyDetected,
      percentage: total > 0 ? (present / total) * 100 : 0,
      records: attendance
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
