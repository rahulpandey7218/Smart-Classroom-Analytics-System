const mongoose = require('mongoose');

const campusPulseSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      default: Date.now,
    },
    attendanceHealth: {
      type: Number,
      default: 0,
    },
    academicHealth: {
      type: Number,
      default: 0,
    },
    engagementHealth: {
      type: Number,
      default: 0,
    },
    placementHealth: {
      type: Number,
      default: 0,
    },
    overallPulseScore: {
      type: Number,
      default: 0,
    },
    trend: {
      type: String,
      enum: ['up', 'down', 'stable'],
      default: 'stable',
    },
    activeAlerts: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CampusPulse', campusPulseSchema);
