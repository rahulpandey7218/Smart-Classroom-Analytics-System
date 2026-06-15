const mongoose = require('mongoose');

const placementReadinessSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      unique: true,
    },
    technicalPerformance: {
      type: Number,
      default: 0,
    },
    academicPerformance: {
      type: Number,
      default: 0,
    },
    attendance: {
      type: Number,
      default: 0,
    },
    projects: {
      type: Number,
      default: 0,
    },
    participation: {
      type: Number,
      default: 0,
    },
    readinessPercentage: {
      type: Number,
      default: 0,
    },
    recommendations: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PlacementReadiness', placementReadinessSchema);
