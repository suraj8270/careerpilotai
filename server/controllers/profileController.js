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

    const updatedUser = await User.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      {
        $set: {
          ...(name && { name: name.trim() }),
          ...(education && { education }),
          ...(Array.isArray(skills) && { skills }),
          ...(Array.isArray(interests) && { interests }),
          ...(careerGoal !== undefined && { careerGoal: careerGoal.trim() }),
          ...(targetRole !== undefined && { targetRole: targetRole.trim() }),
          ...(experienceLevel && { experienceLevel }),
          ...(weeklyHoursAvailable !== undefined && {
            weeklyHoursAvailable: Number(weeklyHoursAvailable)
          }),
          onboardingCompleted: true
        }
      },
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