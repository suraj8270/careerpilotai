export const getSystemHealth = (req, res) => {
  res.status(200).json({
    success: true,
    service: 'CareerPilot AI API',
    status: 'operational',
    phase: 'Phase 1 - Foundation & Connectivity Verified',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    integrations: {
      database: Boolean(process.env.MONGODB_URI) ? 'Configured' : 'Pending Phase 2',
      firebaseAuth: Boolean(process.env.FIREBASE_PROJECT_ID) ? 'Configured' : 'Pending Phase 2',
      geminiAI: Boolean(process.env.GEMINI_API_KEY) ? 'Configured' : 'Pending Phase 5'
    }
  });
};