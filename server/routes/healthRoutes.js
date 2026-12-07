import express from 'express';
import { getSystemHealth } from '../controllers/healthController.js';

const router = express.Router();

router.get('/health', getSystemHealth);

export default router;