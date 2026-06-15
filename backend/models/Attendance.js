const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  date: { type: Date, required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'proxy-detected'], required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveSession' },
  source: { type: String, enum: ['manual', 'qr', 'pin', 'override'], default: 'manual' },
  checkedInAt: { type: Date, default: Date.now },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    latitude: Number,
    longitude: Number,
    accuracy: Number
  },
  deviceInfo: String,
  mockLocationDetected: { type: Boolean, default: false },
  proxyGpsDetected: { type: Boolean, default: false },
  proxyReason: String,
  notes: { type: String }
});

module.exports = mongoose.model('Attendance', attendanceSchema);
