const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    classroomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    attentionScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    participationScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    engagementScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Engagement', engagementSchema);
