import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getSystemHealth = (req, res) => {
  const hasServiceAccount = fs.existsSync(
    path.join(__dirname, '..', 'firebase-service-account.json')
  );
  const hasFirebaseEnv = Boolean(process.env.FIREBASE_PROJECT_ID);

  res.status(200).json({
    success: true,
    service: 'CareerPilot AI API',
    status: 'operational',
    phase: 'Phase 1 - Foundation & Connectivity Verified',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    integrations: {
      database: process.env.MONGODB_URI ? 'Configured' : 'Pending Phase 2',
      firebaseAuth: hasServiceAccount || hasFirebaseEnv ? 'Configured' : 'Pending Phase 2',
      geminiAI: process.env.GEMINI_API_KEY ? 'Configured' : 'Pending Phase 5'
    }
  });
};