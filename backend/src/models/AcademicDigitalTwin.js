const mongoose = require('mongoose');

const academicDigitalTwinSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
    },
    academicScore: {
      type: Number,
      default: 0,
    },
    attendanceScore: {
      type: Number,
      default: 0,
    },
    engagementScore: {
      type: Number,
      default: 0,
    },
    participationScore: {
      type: Number,
      default: 0,
    },
    assignmentScore: {
      type: Number,
      default: 0,
    },
    learningSpeed: {
      type: String,
      enum: ['fast', 'medium', 'slow'],
      default: 'medium',
    },
    burnoutRisk: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    successProbability: {
      type: Number,
      default: 0,
    },
    learningPattern: {
      type: String,
    },
    overallScore: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AcademicDigitalTwin', academicDigitalTwinSchema);
