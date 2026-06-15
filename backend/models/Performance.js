const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true },
  quizMarks: [{ title: String, marks: Number, maxMarks: Number, date: Date }],
  assignmentMarks: [{ title: String, marks: Number, maxMarks: Number, date: Date }],
  examMarks: [{ title: String, marks: Number, maxMarks: Number, date: Date }],
  engagementScore: { type: Number, default: 0 },
  overallGrade: { type: String, enum: ['A', 'B', 'C', 'D', 'F'], default: 'C' },
  weakAreas: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Performance', performanceSchema);
