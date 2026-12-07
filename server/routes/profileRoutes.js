import express from 'express';
import { verifyFirebaseToken } from '../middleware/authMiddleware.js';
import { getMyProfile, updateMyProfile } from '../controllers/profileController.js';

const router = express.Router();

router.get('/me', verifyFirebaseToken, getMyProfile);
router.put('/me', verifyFirebaseToken, updateMyProfile);

export default router;