const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateOtp = require('../utils/generateOtp');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const Joi = require('joi');
const { approvedUsers, normalizeEmail } = require('../../scripts/seedApprovedUsers');

const VALID_ROLES = ['student', 'teacher', 'department', 'admin'];
const PRE_APPROVED_ROLES = ['teacher', 'department', 'admin'];

const roleLabels = {
  student: 'Student',
  teacher: 'Teacher',
  department: 'Department',
  admin: 'Admin',
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage: storage });

const registerSchema = Joi.object({
  name: Joi.string().trim().required(),
  email: Joi.string().email().trim().lowercase().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
  role: Joi.string().valid(...VALID_ROLES).default('student'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required(),
  password: Joi.string().required(),
  role: Joi.string().valid(...VALID_ROLES).default('student'),
});

const otpSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'OTP must be a 6 digit code',
  }),
});

const roleOtpSchema = otpSchema.keys({
  role: Joi.string().valid(...VALID_ROLES).default('student'),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required(),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'OTP must be a 6 digit code',
  }),
  newPassword: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
});

const getOtpExpiry = () => {
  const minutes = Number.parseInt(process.env.OTP_EXPIRES_IN_MINUTES, 10);
  return Date.now() + (Number.isFinite(minutes) && minutes > 0 ? minutes : 10) * 60 * 1000;
};

const getUserRole = (user) => user.role || 'student';

const getSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: getUserRole(user),
  profileImage: user.profileImage,
  isEmailVerified: user.isEmailVerified,
});

const getApprovedUser = (email, role) => approvedUsers.find((user) => (
  normalizeEmail(user.email) === normalizeEmail(email) && user.role === role
));

const createHashedOtp = async () => {
  const otp = generateOtp();
  const salt = await bcrypt.genSalt(10);
  const hashedOtp = await bcrypt.hash(otp, salt);

  return { otp, hashedOtp };
};

const sendVerificationOtp = (email, otp) => sendEmail(
  email,
  'Verify Your Email - Smart Classroom Analytics',
  `Your OTP is: ${otp}`,
  `<h1>Smart Classroom Analytics</h1><p>Your verification OTP is: <strong>${otp}</strong></p>`
);

const register = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { name, email, password, role } = value;

    let userExists = await User.findOne({ email });
    const approvedUser = PRE_APPROVED_ROLES.includes(role) ? getApprovedUser(email, role) : null;

    if (PRE_APPROVED_ROLES.includes(role) && !userExists && !approvedUser) {
      return res.status(403).json({
        success: false,
        message: `${roleLabels[role]} accounts are created by the institution only. Add this email to backend/scripts/seedApprovedUsers.js first.`,
      });
    }

    if (userExists?.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: `This email is already registered as a ${roleLabels[getUserRole(userExists)]} account`,
      });
    }

    if (userExists && getUserRole(userExists) !== role) {
      return res.status(403).json({
        success: false,
        message: `This email has a pending ${roleLabels[getUserRole(userExists)]} signup. It cannot continue from the ${roleLabels[role]} signup page`,
      });
    }

    if (!userExists && approvedUser) {
      userExists = await User.create({
        name: approvedUser.name,
        email,
        password,
        role,
        isEmailVerified: false,
      });
    }

    const { otp, hashedOtp } = await createHashedOtp();

    // Send email but don't block the response
    sendVerificationOtp(email, otp).catch(err => {
      console.error('Failed to send verification email:', err);
    });

    if (userExists) {
      userExists.name = role === 'student' ? name : userExists.name;
      userExists.password = password;
      userExists.role = getUserRole(userExists);
      userExists.otp = hashedOtp;
      userExists.otpExpiresAt = getOtpExpiry();
      await userExists.save();
    } else {
      await User.create({
        name,
        email,
        password,
        role,
        otp: hashedOtp,
        otpExpiresAt: getOtpExpiry(),
      });
    }

    const responseData = {
      success: true,
      message: 'Verification OTP sent successfully',
    };

    res.status(201).json(responseData);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const verifyRegisterOtp = async (req, res) => {
  try {
    const { error, value } = roleOtpSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email, otp, role } = value;

    const user = await User.findOne({ email }).select('+otp +otpExpiresAt');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified',
      });
    }

    if (getUserRole(user) !== role) {
      return res.status(403).json({
        success: false,
        message: `${roleLabels[getUserRole(user)]} accounts cannot verify from the ${roleLabels[role]} signup page`,
      });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found. Please register again.',
      });
    }

    if (Date.now() > user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired',
      });
    }

    const isOtpValid = await user.matchOtp(otp);
    if (!isOtpValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        ...getSafeUser(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email, password, role } = value;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    if (getUserRole(user) !== role) {
      return res.status(403).json({
        success: false,
        message: `${roleLabels[getUserRole(user)]} accounts cannot login from the ${roleLabels[role]} page`,
      });
    }

    if (!user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Please verify your email first',
      });
    }

    const { otp, hashedOtp } = await createHashedOtp();

    user.otp = hashedOtp;
    user.otpExpiresAt = getOtpExpiry();
    await user.save();

    // Send email but don't block response
    sendEmail(
      email,
      'Login OTP - Smart Classroom Analytics',
      `Your login OTP is: ${otp}`,
      `<h1>Smart Classroom Analytics</h1><p>Your login OTP is: <strong>${otp}</strong></p>`
    ).catch(err => {
      console.error('Failed to send login OTP email:', err);
    });

    const responseData = {
      success: true,
      message: 'Login OTP sent',
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const verifyLoginOtp = async (req, res) => {
  try {
    const { error, value } = roleOtpSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email, otp, role } = value;

    const user = await User.findOne({ email }).select('+otp +otpExpiresAt');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (getUserRole(user) !== role) {
      return res.status(403).json({
        success: false,
        message: `${roleLabels[getUserRole(user)]} accounts cannot verify from the ${roleLabels[role]} login page`,
      });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found. Please login again.',
      });
    }

    if (Date.now() > user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired',
      });
    }

    const isOtpValid = await user.matchOtp(otp);
    if (!isOtpValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    user.otp = undefined;
    user.otpExpiresAt = undefined;
    user.lastLogin = Date.now();
    await user.save();

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        ...getSafeUser(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { error, value } = forgotPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email } = value;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const { otp, hashedOtp } = await createHashedOtp();

    user.otp = hashedOtp;
    user.otpExpiresAt = getOtpExpiry();
    await user.save();

    await sendEmail(
      email,
      'Reset Password OTP - Smart Classroom Analytics',
      `Your password reset OTP is: ${otp}`,
      `<h1>Smart Classroom Analytics</h1><p>Your password reset OTP is: <strong>${otp}</strong></p>`
    );

    res.status(200).json({
      success: true,
      message: 'Password reset OTP sent',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { error, value } = resetPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email, otp, newPassword } = value;

    const user = await User.findOne({ email }).select('+otp +otpExpiresAt');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (!user.otp || !user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active OTP found. Please request a new password reset.',
      });
    }

    if (Date.now() > user.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired',
      });
    }

    const isOtpValid = await user.matchOtp(otp);
    if (!isOtpValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    user.password = newPassword;
    user.otp = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp -otpExpiresAt');
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.name = req.body.name || user.name;
    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      user: {
        ...getSafeUser(updatedUser),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'smart-classroom/profile-images',
    });

    const user = await User.findById(req.user._id);
    user.profileImage = result.secure_url;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile image uploaded successfully',
      profileImage: result.secure_url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  register,
  verifyRegisterOtp,
  login,
  verifyLoginOtp,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  uploadProfileImage,
  upload,
};
