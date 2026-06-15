const mongoose = require('mongoose');

const emotionSchema = new mongoose.Schema(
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
    emotion: {
      type: String,
      enum: ['interested', 'happy', 'neutral', 'confused', 'bored', 'frustrated'],
      required: true,
    },
    confidence: {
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

module.exports = mongoose.model('Emotion', emotionSchema);
