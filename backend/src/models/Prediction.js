const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    gradePrediction: {
      type: String,
    },
    attendancePrediction: {
      type: Number,
    },
    failureRisk: {
      type: Number,
      default: 0,
    },
    successProbability: {
      type: Number,
      default: 0,
    },
    placementReadiness: {
      type: Number,
      default: 0,
    },
    reasons: [
      {
        type: String,
      },
    ],
    contributingFactors: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Prediction', predictionSchema);
