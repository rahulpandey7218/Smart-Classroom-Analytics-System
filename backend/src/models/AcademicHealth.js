const mongoose = require('mongoose');

const academicHealthSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
    },
    attendance: {
      type: Number,
      default: 0,
    },
    performance: {
      type: Number,
      default: 0,
    },
    assignments: {
      type: Number,
      default: 0,
    },
    participation: {
      type: Number,
      default: 0,
    },
    engagement: {
      type: Number,
      default: 0,
    },
    overallScore: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['excellent', 'good', 'moderate', 'poor', 'critical'],
      default: 'good',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AcademicHealth', academicHealthSchema);
