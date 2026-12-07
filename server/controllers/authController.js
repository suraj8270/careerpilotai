import User from '../models/User.js';

export const syncUser = async (req, res, next) => {
  try {
    const { uid, email, name, picture } = req.user;
    const customName = req.body?.name?.trim();

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        email,
        name: customName || name,
        photoURL: picture || ''
      });
    } else if (customName && user.name !== customName) {
      user.name = customName;
      await user.save();
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found in database'
      });
    }
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};