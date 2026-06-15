const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const auth = require('../middleware/auth');
const { sendOTP } = require('../utils/email');
const { isAllowedRoleEmail } = require('../utils/allowedUsers');
const { ensureStudentClassAssignment } = require('../utils/classAssignment');
const { assignClassesToTeacher } = require('../utils/assignClassesToTeacher');

const DEFAULT_ROLE_PASSWORD = process.env.DEFAULT_ROLE_PASSWORD || '123456789';
const SIX_MONTHS_MS = 1000 * 60 * 60 * 24 * 30 * 6;

const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalizeEmail = (email) => email.trim().toLowerCase();
const findUserByEmail = (email) => User.findOne({ email: new RegExp(`^${escapeRegExp(email.trim())}$`, 'i') });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Register
router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').optional().isLength({ min: 6 }),
  body('role').isIn(['admin', 'teacher', 'student'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  let { name, email, password, role, rollNo, employeeId, semester, department, subjects, section, phone } = req.body;
  const normalizedEmail = normalizeEmail(email);

  if (role === 'student' && !password) {
    if (!password) return res.status(400).json({ success: false, message: 'Password is required for student registration' });
  }

  let defaultPasswordUsed = false;
  if ((role === 'teacher' || role === 'admin') && !password) {
    password = DEFAULT_ROLE_PASSWORD;
    defaultPasswordUsed = true;
  }

  try {
    let user = await findUserByEmail(normalizedEmail);
    const otp = generateOTP();

    if ((role === 'teacher' || role === 'admin') && !isAllowedRoleEmail(role, normalizedEmail)) {
      return res.status(403).json({ success: false, message: `This email is not authorized to register as ${role}.` });
    }

    if (user) {
      if (user.isVerified) return res.status(409).json({ success: false, message: 'Email is already registered' });

      // Allow re-registration for unverified users and resend OTP instead of blocking them.
      user.name = name;
      user.password = password;
      user.role = role;
      user.email = normalizedEmail;
      user.otp = otp;
      user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      const existingStudent = await Student.findOne({ user: user._id });
      const existingTeacher = await Teacher.findOne({ user: user._id });

      if (role === 'student') {
        if (!rollNo) return res.status(400).json({ success: false, message: 'Roll number is required for student registration' });
        if (!section) return res.status(400).json({ success: false, message: 'Section is required for student registration' });
        const duplicateStudent = await Student.findOne({ rollNo });
        if (duplicateStudent && duplicateStudent.user.toString() !== user._id.toString()) {
          return res.status(409).json({ success: false, message: 'Roll number is already registered' });
        }
        if (existingTeacher) await Teacher.findOneAndDelete({ user: user._id });
        if (existingStudent) {
          existingStudent.rollNo = rollNo;
          existingStudent.semester = semester;
          existingStudent.department = department;
          existingStudent.section = section;
          existingStudent.phone = phone;
          if (req.body.classId) existingStudent.class = req.body.classId;
          await existingStudent.save();
          await ensureStudentClassAssignment(existingStudent, { createIfMissing: true });
        } else {
          const student = await new Student({ user: user._id, rollNo, semester, department, section, phone, class: req.body.classId }).save();
          await ensureStudentClassAssignment(student, { createIfMissing: true });
        }
      } else if (role === 'teacher') {
        if (!employeeId) return res.status(400).json({ success: false, message: 'Employee ID is required for teacher registration' });
        const duplicateTeacher = await Teacher.findOne({ employeeId });
        if (duplicateTeacher && duplicateTeacher.user.toString() !== user._id.toString()) {
          return res.status(409).json({ success: false, message: 'Employee ID is already registered' });
        }
        if (existingStudent) await Student.findOneAndDelete({ user: user._id });
        if (existingTeacher) {
          existingTeacher.employeeId = employeeId;
          existingTeacher.department = department;
          existingTeacher.subjects = Array.isArray(subjects) ? subjects : (subjects ? subjects.split(',').map((item) => item.trim()) : []);
          await existingTeacher.save();
        } else {
          await new Teacher({ user: user._id, employeeId, department, subjects: Array.isArray(subjects) ? subjects : (subjects ? subjects.split(',').map((item) => item.trim()) : []) }).save();
        }
      } else {
        if (existingStudent) await Student.findOneAndDelete({ user: user._id });
        if (existingTeacher) await Teacher.findOneAndDelete({ user: user._id });
      }
    } else {
      if (role === 'student') {
        if (!rollNo) return res.status(400).json({ success: false, message: 'rollNo is required for student registration' });
        if (!section) return res.status(400).json({ success: false, message: 'section is required for student registration' });
        const existingStudent = await Student.findOne({ rollNo });
        if (existingStudent) return res.status(409).json({ success: false, message: 'Roll number already registered' });
      }

      user = new User({
        name,
        email: normalizedEmail,
        password,
        role,
        otp,
        otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
        isVerified: false
      });
      await user.save();

      if (role === 'student') {
        try {
          const student = new Student({ user: user._id, rollNo, semester, department, section, phone, class: req.body.classId });
          await student.save();
          await ensureStudentClassAssignment(student, { createIfMissing: true });
        } catch (studentErr) {
          await User.findByIdAndDelete(user._id);
          throw studentErr;
        }
      } else if (role === 'teacher') {
        await new Teacher({ user: user._id, employeeId, department, subjects: Array.isArray(subjects) ? subjects : (subjects ? subjects.split(',').map((item) => item.trim()) : []) }).save();
      }
    }

    await sendOTP(normalizedEmail, otp);
    res.json({ success: true, message: 'OTP sent to email', defaultPassword: defaultPasswordUsed ? DEFAULT_ROLE_PASSWORD : undefined });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
      let message = 'Duplicate field value entered';
      if (field === 'email') message = 'Email is already registered';
      if (field === 'rollNo') message = 'Roll number is already registered';
      return res.status(409).json({ success: false, message });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password, role } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await findUserByEmail(normalizedEmail);
    if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const now = Date.now();
    if (!user.lastLoginAt || now - new Date(user.lastLoginAt).getTime() <= SIX_MONTHS_MS) {
      user.lastLoginAt = new Date(now);
      await user.save();
      const normalizedRole = user.role?.toString().trim().toLowerCase();
      const token = jwt.sign({ id: user._id, role: normalizedRole }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
      return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: normalizedRole }, message: 'Login successful' });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(now + 10 * 60 * 1000);
    await user.save();

    await sendOTP(user.email, otp);
    res.json({ success: true, otpRequired: true, message: 'OTP sent to email for secure login' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await findUserByEmail(normalizedEmail);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const resetOtp = generateOTP();
    user.passwordResetOtp = resetOtp;
    user.passwordResetExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTP(user.email, resetOtp);
    res.json({ success: true, message: 'Password reset OTP sent to email' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  const { email, otp, password } = req.body;
  try {
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({
      email: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i'),
      passwordResetOtp: otp,
      passwordResetExpiry: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired reset OTP' });

    user.password = password;
    user.passwordResetOtp = null;
    user.passwordResetExpiry = null;
    await user.save();

    res.json({ success: true, message: 'Password reset successful. You can now login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Send OTP (resend)
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await findUserByEmail(normalizedEmail);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTP(user.email, otp);
    res.json({ success: true, message: 'OTP sent to email' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i'), otp, otpExpiry: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });

    user.isVerified = true;
    user.lastLoginAt = new Date();
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // If user is a teacher, automatically assign 3-4 classes
    if (user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: user._id });
      if (teacher) {
        await assignClassesToTeacher(teacher._id, teacher.department);
      }
    }

    const normalizedRole = user.role?.toString().trim().toLowerCase();
    const token = jwt.sign({ id: user._id, role: normalizedRole }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({ message: 'OTP verified successfully', token, user: { id: user._id, name: user.name, email: user.email, role: normalizedRole } });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Verify Register OTP
router.post('/verify-register-otp', async (req, res) => {
  const { email, otp, role } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ 
      email: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i'), 
      otp, 
      otpExpiry: { $gt: new Date() } 
    });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    user.isVerified = true;
    user.lastLoginAt = new Date();
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // If user is a teacher, automatically assign 3-4 classes
    if (user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: user._id });
      if (teacher) {
        await assignClassesToTeacher(teacher._id, teacher.department);
      }
    }

    const normalizedRole = user.role?.toString().trim().toLowerCase();
    const token = jwt.sign({ id: user._id, role: normalizedRole }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({ 
      success: true, 
      message: 'OTP verified successfully', 
      token, 
      user: { id: user._id, name: user.name, email: user.email, role: normalizedRole } 
    });
  } catch (err) {
    console.error('Verify Register OTP error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Verify Login OTP
router.post('/verify-login-otp', async (req, res) => {
  const { email, otp, role } = req.body;
  try {
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ 
      email: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i'), 
      otp, 
      otpExpiry: { $gt: new Date() } 
    });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    user.lastLoginAt = new Date();
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    const normalizedRole = user.role?.toString().trim().toLowerCase();
    const token = jwt.sign({ id: user._id, role: normalizedRole }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({ 
      success: true, 
      message: 'Login successful', 
      token, 
      user: { id: user._id, name: user.name, email: user.email, role: normalizedRole } 
    });
  } catch (err) {
    console.error('Verify Login OTP error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const normalizedUser = { ...user.toObject(), role: user.role?.toString().trim().toLowerCase() };
    res.json({ success: true, user: normalizedUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    if (req.body.name) user.name = req.body.name;
    if (req.body.profileImage) user.profileImage = req.body.profileImage;
    await user.save();
    
    const normalizedUser = { ...user.toObject(), role: user.role?.toString().trim().toLowerCase() };
    res.json({ success: true, user: normalizedUser, message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Upload Profile Image
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload-profile-image', auth, upload.single('profileImage'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream({ folder: 'profile-images' }, (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    });
    
    const user = await User.findById(req.user.id).select('-password');
    user.profileImage = uploadResult.secure_url;
    await user.save();
    
    const normalizedUser = { ...user.toObject(), role: user.role?.toString().trim().toLowerCase() };
    res.json({ success: true, user: normalizedUser, message: 'Profile image uploaded' });
  } catch (err) {
    console.error('Upload profile image error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const normalizedUser = { ...user.toObject(), role: user.role?.toString().trim().toLowerCase() };
    res.json(normalizedUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
