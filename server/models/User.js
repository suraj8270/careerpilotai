import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    photoURL: { type: String, default: '' },
    education: {
      degree: { type: String, default: '' },
      branch: { type: String, default: '' },
      yearOfStudy: { type: String, default: '' },
      college: { type: String, default: '' }
    },
    skills: { type: [skillSchema], default: [] },
    interests: { type: [String], default: [] },
    careerGoal: { type: String, default: '' },
    targetRole: { type: String, default: '' },
    experienceLevel: {
      type: String,
      enum: ['Student / Fresher', 'Internship Experience', '0-2 Years Experience'],
      default: 'Student / Fresher'
    },
    weeklyHoursAvailable: { type: Number, default: 10, min: 1, max: 60 },
    onboardingCompleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;