const mongoose = require('mongoose');

const rubricSchema = new mongoose.Schema({
  criteria: { type: String, required: true },
  weight: { type: Number, required: true },
  maxMarks: { type: Number, required: true }
});

const submissionSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  submittedAt: { type: Date, default: Date.now },
  fileUrl: String,
  attachments: [{ url: String, public_id: String, fileName: String }],
  marks: Number,
  feedback: String,
  attempt: { type: Number, default: 1 },
  status: { type: String, enum: ['submitted', 'graded', 'late', 'resubmitted'], default: 'submitted' },
  gradedAt: Date,
  updatedAt: Date
});

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  subject: { type: String, required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  dueDate: { type: Date, required: true },
  reminderAt: { type: Date },
  maxMarks: { type: Number, default: 100 },
  rubric: [rubricSchema],
  resubmissionAllowed: { type: Boolean, default: true },
  resubmissionDeadline: { type: Date },
  latePenaltyPercent: { type: Number, default: 10 },
  attachments: [{ url: String, public_id: String, fileName: String }],
  status: { type: String, enum: ['draft', 'published', 'closed'], default: 'published' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  submissions: [submissionSchema]
});

assignmentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (!this.reminderAt && this.dueDate) {
    const twoDaysBefore = new Date(this.dueDate.getTime() - 2 * 24 * 60 * 60 * 1000);
    if (twoDaysBefore > new Date()) {
      this.reminderAt = twoDaysBefore;
    }
  }
  next();
});

module.exports = mongoose.model('Assignment', assignmentSchema);
