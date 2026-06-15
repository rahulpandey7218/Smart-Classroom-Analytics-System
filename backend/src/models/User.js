const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    profileImage: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['student', 'teacher', 'department', 'admin'],
      default: 'student',
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
      select: false,
    },
    otpExpiresAt: {
      type: Date,
      select: false,
    },
    lastLogin: {
      type: Date,
    },
    academicHealthScore: {
      type: Number,
      default: null,
    },
    placementReadinessScore: {
      type: Number,
      default: null,
    },
    successProbability: {
      type: Number,
      default: null,
    },
    burnoutRisk: {
      type: String,
      enum: ['low', 'medium', 'high', null],
      default: null,
    },
    digitalTwinEnabled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.matchOtp = async function (enteredOtp) {
  if (!enteredOtp || !this.otp) {
    return false;
  }

  return await bcrypt.compare(enteredOtp, this.otp);
};

module.exports = mongoose.model('User', userSchema);
