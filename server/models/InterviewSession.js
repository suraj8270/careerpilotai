import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    focusArea: { type: String, default: '' },
    difficulty: { type: String, default: 'Medium' },
    userAnswer: { type: String, required: true },
    score: { type: Number, required: true },
    verdict: { type: String, default: '' },
    whatWentWell: { type: [String], default: [] },
    missingPoints: { type: [String], default: [] },
    sampleStrongAnswer: { type: String, default: '' }
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firebaseUid: { type: String, required: true, index: true },
    roleTitle: { type: String, required: true },
    interviewType: { type: String, default: 'Technical' },
    averageScore: { type: Number, default: 0 },
    rounds: { type: [roundSchema], default: [] }
  },
  { timestamps: true }
);

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);
export default InterviewSession;