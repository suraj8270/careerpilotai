import { initFirebaseAdmin } from '../config/firebaseAdmin.js';

export const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing or invalid Authorization header'
      });
    }

    const token = authHeader.split('Bearer ')[1];
    const auth = initFirebaseAdmin();

    if (!auth) {
      return res.status(500).json({
        success: false,
        message: 'Firebase Admin SDK is not configured on the server'
      });
    }

    const decodedToken = await auth.verifyIdToken(token);
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || decodedToken.email?.split('@')[0] || 'Student',
      picture: decodedToken.picture || ''
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or expired authentication token'
    });
  }
};