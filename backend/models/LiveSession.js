const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subject: { type: String, required: true },
  durationMinutes: { type: Number, default: 45 },
  startedAt: { type: Date, default: Date.now },
  endsAt: { type: Date },
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  sessionPin: { type: String, required: true },
  qrToken: { type: String, required: true },
  teacherLocation: {
    latitude: Number,
    longitude: Number,
    accuracy: Number
  },
  allowedRadiusMeters: { type: Number, default: 150 },
  notes: { type: String },
  participants: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    checkedInAt: { type: Date },
    source: { type: String, enum: ['qr', 'pin', 'manual'], default: 'pin' }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LiveSession', sessionSchema);
