import User from '../models/User.js';

export const syncUser = async (req, res, next) => {
  try {
    const { uid, email, name, picture } = req.user;
    const customName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Authenticated account must include an email address'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const resolvedName = customName || name || 'Student';

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      try {
        user = await User.findOneAndUpdate(
          { firebaseUid: uid },
          {
            $setOnInsert: {
              firebaseUid: uid,
              email: normalizedEmail,
              name: resolvedName,
              photoURL: picture || ''
            }
          },
          { new: true, upsert: true, runValidators: true }
        );
      } catch (err) {
        if (err?.code === 11000) {
          user = await User.findOne({ firebaseUid: uid });
          if (!user) {
            // Re-link existing email record if Firebase UID changed for the same verified email
            user = await User.findOneAndUpdate(
              { email: normalizedEmail },
              {
                $set: {
                  firebaseUid: uid,
                  name: resolvedName,
                  ...(picture ? { photoURL: picture } : {})
                }
              },
              { new: true, runValidators: true }
            );
          }
        } else {
          throw err;
        }
      }
    }

    if (user && ((customName && user.name !== customName) || (picture && user.photoURL !== picture))) {
      if (customName) user.name = customName;
      if (picture) user.photoURL = picture;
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