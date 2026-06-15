const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const multer = require('multer');
const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');
const Assignment = require('../models/Assignment');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { requireStudentProfile } = require('../utils/studentHelpers');

const upload = multer({ storage: multer.memoryStorage() });
const uploadToCloudinary = (buffer, resourceType = 'auto') => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({ folder: 'smart-classroom-assignments', resource_type: resourceType }, (error, result) => {
    if (error) return reject(error);
    resolve(result);
  });
  streamifier.createReadStream(buffer).pipe(stream);
});

router.post('/', auth, roleCheck(['teacher']), async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id }).populate('user');
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });
    const { title, description, subject, dueDate, class: classId, maxMarks, attachments } = req.body;
    if (!classId) return res.status(400).json({ message: 'Class is required' });
    if (!title) return res.status(400).json({ message: 'Assignment title is required' });
    if (!subject) return res.status(400).json({ message: 'Assignment subject is required' });
    if (!dueDate) return res.status(400).json({ message: 'Assignment due date is required' });

    const cls = await Class.findById(classId).populate('students.user');
    const assignment = new Assignment({
      title,
      description,
      subject,
      teacher: teacher._id,
      class: classId,
      dueDate,
      maxMarks: maxMarks || 100,
      attachments: Array.isArray(attachments) ? attachments : [],
      status: 'published'
    });
    await assignment.save();

    // Send real-time notification to all students in class and create notifications in DB
    if (cls && cls.students && cls.students.length > 0) {
      for (const student of cls.students) {
        const studentUser = student.user;
        if (studentUser) {
          const notification = new Notification({
            user: studentUser._id,
            type: 'assignment',
            title: `New Assignment: ${title}`,
            message: `${teacher.user.name} has assigned a new assignment in ${subject}. Deadline: ${new Date(dueDate).toLocaleDateString()}`,
            meta: { assignmentId: assignment._id, classId: classId },
            channel: 'in-app'
          });
          await notification.save();

          // Send via socket.io if user is connected
          if (req.io) {
            req.io.to(`user-${studentUser._id.toString()}`).emit('new-notification', notification);
            req.io.to(`user-${studentUser._id.toString()}`).emit('new-assignment', assignment);
          }
        }
      }
    }

    res.json(assignment);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
});

router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    
    // Cloudinary free plan max is 10MB (10485760 bytes)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
    if (req.file.size > MAX_FILE_SIZE) {
      return res.status(400).json({ 
        message: `File size too large (${(req.file.size / (1024 * 1024)).toFixed(2)} MB). Maximum allowed size is 10 MB.` 
      });
    }
    
    const resourceType = req.file.mimetype.startsWith('image/') ? 'image' : 'raw';
    const result = await uploadToCloudinary(req.file.buffer, resourceType);
    res.json({ url: result.secure_url || result.url, public_id: result.public_id, original_filename: result.original_filename });
  } catch (err) {
    console.error('Upload error:', err);
    if (err.message?.includes('File size too large')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Error uploading file. Please try again with a smaller file (max 10 MB).' });
    }
  }
});

// Get all assignments (for logged in user context)
router.get('/', auth, async (req, res) => {
  try {
    let assignments;
    if (req.user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: req.user.id });
      if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });
      if (req.query.previewStudent === 'true') {
        const classes = await Class.find({ teacher: teacher._id }).select('_id');
        const classIds = classes.map((cls) => cls._id);
        assignments = await Assignment.find({ class: { $in: classIds } })
          .populate('class', 'name')
          .populate({ path: 'submissions.student', select: 'rollNo', populate: { path: 'user', select: 'name' } });
      } else {
        assignments = await Assignment.find({ teacher: teacher._id })
          .populate('class', 'name')
          .populate({ path: 'submissions.student', select: 'rollNo', populate: { path: 'user', select: 'name' } });
      }
      console.log('Sending teacher assignments:', assignments.map(a => ({ 
        title: a.title, 
        submissions: a.submissions.map(s => ({ 
          student: s.student?._id, 
          name: s.student?.user?.name, 
          rollNo: s.student?.rollNo 
        })) 
      })));
    } else {
      const Student = require('../models/Student');
      const { requireStudentProfile } = require('../utils/studentHelpers');
      const student = await requireStudentProfile(req, res, { populate: 'class' });
      if (!student) return;
      let classIds = [];
      const studentClassId = student.class?._id || student.class;
      if (studentClassId) classIds.push(studentClassId.toString());

      if (!classIds.length) {
        const studentClass = await Class.findOne({ students: student._id }).select('_id');
        if (studentClass?._id) classIds.push(studentClass._id.toString());
      }

      if (!classIds.length && student.department && student.semester != null) {
        const matchingClasses = await Class.find({
          department: new RegExp(`^${student.department.toString().trim()}$`, 'i'),
          semester: Number(student.semester)
        }).select('_id');
        classIds.push(...matchingClasses.map((cls) => cls._id.toString()));
      }

      classIds = [...new Set(classIds)];

      if (!classIds.length) {
        assignments = [];
      } else {
        assignments = await Assignment.find({ class: { $in: classIds } })
          .populate('teacher', 'employeeId')
          .populate({ path: 'submissions.student', populate: { path: 'user', select: 'name' } });
      }
    }
    res.json(assignments);
  } catch (err) {
    console.error('GET /assignment error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get single assignment
router.get('/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('teacher', 'employeeId')
      .populate('class', 'name')
      .populate({ path: 'submissions.student', select: 'rollNo', populate: { path: 'user', select: 'name' } });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit assignment for authenticated student
router.post('/:id/submit', auth, async (req, res) => {
  try {
    console.log('Submitting assignment for user:', req.user);
    const student = await requireStudentProfile(req, res, { createIfMissingClass: true });
    if (!student) return;
    console.log('Found student:', student);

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
    // Populate the assignment before returning it
    const populatedAssignment = await Assignment.findById(assignment._id)
      .populate('class', 'name')
      .populate({ path: 'submissions.student', select: 'rollNo', populate: { path: 'user', select: 'name' } });
    console.log('Submission completed, sending assignment:', populatedAssignment.submissions);
    res.json({ message: 'Assignment submitted', assignment: populatedAssignment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Debug endpoint to get raw assignment data
router.get('/debug/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id).lean();
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
