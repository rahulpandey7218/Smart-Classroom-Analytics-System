const mongoose = require('mongoose');

const burnoutRiskSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
    },
    riskScore: {
      type: Number,
      default: 0,
    },
    attendanceTrend: {
      type: String,
      enum: ['stable', 'declining', 'improving'],
      default: 'stable',
    },
    performanceTrend: {
      type: String,
      enum: ['stable', 'declining', 'improving'],
      default: 'stable',
    },
    engagementTrend: {
      type: String,
      enum: ['stable', 'declining', 'improving'],
      default: 'stable',
    },
    stressIndicators: [
      {
        type: String,
      },
    ],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('BurnoutRisk', burnoutRiskSchema);
