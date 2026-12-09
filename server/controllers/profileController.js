import User from '../models/User.js';

export const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const {
      name,
      education,
      skills,
      interests,
      careerGoal,
      targetRole,
      experienceLevel,
      weeklyHoursAvailable
    } = req.body;

    const updates = {
      onboardingCompleted: true
    };

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim();
    }
    if (education && typeof education === 'object') {
      updates.education = education;
    }
    if (Array.isArray(skills)) {
      updates.skills = skills;
    }
    if (Array.isArray(interests)) {
      updates.interests = interests;
    }
    if (typeof careerGoal === 'string') {
      updates.careerGoal = careerGoal.trim();
    }
    if (typeof targetRole === 'string') {
      updates.targetRole = targetRole.trim();
    }
    if (typeof experienceLevel === 'string' && experienceLevel) {
      updates.experienceLevel = experienceLevel;
    }
    if (weeklyHoursAvailable !== undefined && weeklyHoursAvailable !== '') {
      const parsedHours = Number(weeklyHoursAvailable);
      if (!Number.isFinite(parsedHours) || parsedHours < 1 || parsedHours > 60) {
        return res.status(400).json({
          success: false,
          message: 'Weekly study hours must be between 1 and 60.'
        });
      }
      updates.weeklyHoursAvailable = Math.round(parsedHours);
    }

    const updatedUser = await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'Career profile saved successfully',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};