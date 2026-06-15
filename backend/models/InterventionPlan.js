const mongoose = require('mongoose');

const interventionPlanSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reasons: [{ type: String, required: true }],
  recommendedActions: [{ type: String, required: true }],
  status: { type: String, enum: ['draft', 'pending', 'approved', 'rejected', 'completed'], default: 'draft' },
  notes: { type: String },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

interventionPlanSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('InterventionPlan', interventionPlanSchema);
