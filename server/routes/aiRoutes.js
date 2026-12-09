import express from 'express';
import { verifyFirebaseToken } from '../middleware/authMiddleware.js';
import {
  runCareerAnalysis,
  getLatestAnalysis,
  toggleRoadmapStep,
  getChatSessions,
  saveChatSession,
  deleteChatSession,
  mentorChat,
  mentorChatStream,
  reviewResume,
  matchJobDescription,
  getMockQuestion,
  gradeMockAnswer,
  getInterviewHistory,
  generateResumeEnhancement
} from '../controllers/aiController.js';

const router = express.Router();

router.get('/latest', verifyFirebaseToken, getLatestAnalysis);
router.post('/analyze', verifyFirebaseToken, runCareerAnalysis);
router.patch('/roadmap/toggle', verifyFirebaseToken, toggleRoadmapStep);

router.get('/chats', verifyFirebaseToken, getChatSessions);
router.post('/chats', verifyFirebaseToken, saveChatSession);
router.delete('/chats/:id', verifyFirebaseToken, deleteChatSession);
router.post('/chat', verifyFirebaseToken, mentorChat);
router.post('/chat/stream', verifyFirebaseToken, mentorChatStream);

router.post('/resume-review', verifyFirebaseToken, reviewResume);
router.post('/resume-generate', verifyFirebaseToken, generateResumeEnhancement);
router.post('/job-match', verifyFirebaseToken, matchJobDescription);

router.get('/interview/history', verifyFirebaseToken, getInterviewHistory);
router.post('/interview/question', verifyFirebaseToken, getMockQuestion);
router.post('/interview/evaluate', verifyFirebaseToken, gradeMockAnswer);

export default router;