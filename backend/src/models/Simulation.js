const mongoose = require('mongoose');

const simulationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    attendanceChange: {
      type: Number,
      default: 0,
    },
    assignmentCompletionChange: {
      type: Number,
      default: 0,
    },
    quizImprovement: {
      type: Number,
      default: 0,
    },
    engagementImprovement: {
      type: Number,
      default: 0,
    },
    predictedGrade: {
      type: String,
    },
    predictedCGPA: {
      type: Number,
    },
    successProbability: {
      type: Number,
    },
    placementReadiness: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Simulation', simulationSchema);
