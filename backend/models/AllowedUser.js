const mongoose = require('mongoose');

const allowedUserSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, enum: ['teacher', 'admin'], required: true },
  active: { type: Boolean, default: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

allowedUserSchema.index({ email: 1, role: 1 }, { unique: true });

module.exports = mongoose.model('AllowedUser', allowedUserSchema);
