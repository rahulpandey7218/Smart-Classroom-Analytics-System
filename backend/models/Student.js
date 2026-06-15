const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rollNo: { type: String, required: true, unique: true },
  semester: { type: Number, required: true },
  department: { type: String, required: true },
  section: { type: String, default: 'A' },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  attendancePercentage: { type: Number, default: 0 },
  parentEmail: { type: String },
  phone: { type: String },
  riskScore: { type: Number, default: 0 },
  profilePicUrl: { type: String },
  statusFlags: [{ type: String }] 
});

module.exports = mongoose.model('Student', studentSchema);
