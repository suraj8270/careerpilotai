import mongoose from 'mongoose';

const careerMatchSchema = new mongoose.Schema(
  {
    roleTitle: { type: String, required: true },
    matchScore: { type: Number, required: true },
    summary: { type: String, required: true },
    whyItFits: { type: String, required: true },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    averageSalaryRange: { type: String, default: '' },
    growthOutlook: { type: String, default: '' }
  },
  { _id: false }
);

const roadmapPhaseSchema = new mongoose.Schema(
  {
    phase: { type: String, required: true },
    duration: { type: String, required: true },
    focusTopics: { type: [String], default: [] },
    projectIdea: { type: String, required: true },
    completed: { type: Boolean, default: false }
  },
  { _id: false }
);

const careerAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firebaseUid: { type: String, required: true, index: true },
    overallReadinessScore: { type: Number, required: true },
    executiveSummary: { type: String, required: true },
    careerMatches: { type: [careerMatchSchema], default: [] },
    recommendedRoadmap: { type: [roadmapPhaseSchema], default: [] }
  },
  { timestamps: true }
);

const CareerAnalysis = mongoose.model('CareerAnalysis', careerAnalysisSchema);
export default CareerAnalysis;