import express from 'express';
import { verifyFirebaseToken } from '../middleware/authMiddleware.js';
import { syncUser, getCurrentUser } from '../controllers/authController.js';

const router = express.Router();

router.post('/sync', verifyFirebaseToken, syncUser);
router.get('/me', verifyFirebaseToken, getCurrentUser);

export default router;
