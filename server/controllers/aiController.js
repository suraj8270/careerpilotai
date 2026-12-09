import User from '../models/User.js';
import CareerAnalysis from '../models/CareerAnalysis.js';
import ChatSession from '../models/ChatSession.js';
import InterviewSession from '../models/InterviewSession.js';
import {
  generateCareerAnalysis,
  chatWithCareerMentor,
  streamCareerMentor,
  analyzeResumeText,
  analyzeJobDescription,
  generateInterviewQuestion,
  evaluateInterviewAnswer,
  generateResumeContent
} from '../services/geminiService.js';

export const runCareerAnalysis = async (req, res, next) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    if (!user.skills || user.skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please add at least one skill in your profile before running AI analysis.'
      });
    }

    const aiResult = await generateCareerAnalysis(user);

    const savedAnalysis = await CareerAnalysis.create({
      userId: user._id,
      firebaseUid: user.firebaseUid,
      overallReadinessScore: aiResult.overallReadinessScore,
      executiveSummary: aiResult.executiveSummary,
      careerMatches: aiResult.careerMatches || [],
      recommendedRoadmap: (aiResult.recommendedRoadmap || []).map((step) => ({
        ...step,
        completed: false
      }))
    });

    res.status(201).json({
      success: true,
      analysis: savedAnalysis
    });
  } catch (error) {
    next(error);
  }
};

export const getLatestAnalysis = async (req, res, next) => {
  try {
    const latest = await CareerAnalysis.findOne({ firebaseUid: req.user.uid }).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      analysis: latest || null
    });
  } catch (error) {
    next(error);
  }
};

export const toggleRoadmapStep = async (req, res, next) => {
  try {
    const { analysisId, phaseIndex } = req.body;
    if (!analysisId || !Number.isInteger(phaseIndex) || phaseIndex < 0) {
      return res.status(400).json({ success: false, message: 'Invalid roadmap phase request' });
    }

    const analysis = await CareerAnalysis.findOne({
      _id: analysisId,
      firebaseUid: req.user.uid
    });

    if (!analysis || !analysis.recommendedRoadmap[phaseIndex]) {
      return res.status(404).json({ success: false, message: 'Roadmap phase not found' });
    }

    analysis.recommendedRoadmap[phaseIndex].completed =
      !analysis.recommendedRoadmap[phaseIndex].completed;
    analysis.markModified('recommendedRoadmap');
    await analysis.save();

    res.json({ success: true, analysis });
  } catch (error) {
    next(error);
  }
};

/* --- Persistent Chat Sessions --- */
export const getChatSessions = async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ firebaseUid: req.user.uid })
      .sort({ updatedAt: -1 })
      .limit(15);
    res.json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

export const saveChatSession = async (req, res, next) => {
  try {
    const { sessionId, title, messages } = req.body;
    const sanitizedMessages = Array.isArray(messages)
      ? messages.filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
      : [];
    if (sanitizedMessages.length === 0) {
      return res.status(400).json({ success: false, message: 'Messages array is required' });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (sessionId) {
      const updated = await ChatSession.findOneAndUpdate(
        { _id: sessionId, firebaseUid: req.user.uid },
        { ...(title ? { title } : {}), messages: sanitizedMessages },
        { new: true, runValidators: true }
      );
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Chat session not found' });
      }
      return res.json({ success: true, session: updated });
    }

    const created = await ChatSession.create({
      userId: user._id,
      firebaseUid: req.user.uid,
      title: title || sanitizedMessages[0]?.content?.slice(0, 42) || 'New Session',
      messages: sanitizedMessages
    });

    res.status(201).json({ success: true, session: created });
  } catch (error) {
    next(error);
  }
};

export const deleteChatSession = async (req, res, next) => {
  try {
    await ChatSession.findOneAndDelete({
      _id: req.params.id,
      firebaseUid: req.user.uid
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const mentorChat = async (req, res, next) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: 'Messages array is required' });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const latestAnalysis = await CareerAnalysis.findOne({ firebaseUid: req.user.uid }).sort({
      createdAt: -1
    });

    const reply = await chatWithCareerMentor({
      userProfile: user,
      latestAnalysis,
      messages
    });

    res.json({ success: true, reply });
  } catch (error) {
    next(error);
  }
};

export const mentorChatStream = async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: 'Messages array is required' });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const latestAnalysis = await CareerAnalysis.findOne({ firebaseUid: req.user.uid }).sort({
      createdAt: -1
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    await streamCareerMentor({
      userProfile: user,
      latestAnalysis,
      messages,
      onChunk: (textChunk) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
      }
    });

    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Streaming failed'
      });
    }
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: error.message || 'Streaming failed' })}\n\n`);
      res.end();
    }
  }
};

/* --- Resume & Job Description Tailoring --- */
export const reviewResume = async (req, res, next) => {
  try {
    const { resumeText, targetRole } = req.body;
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least 50 characters of resume text for review.'
      });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const review = await analyzeResumeText({
      userProfile: user,
      targetRole,
      resumeText
    });

    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

export const matchJobDescription = async (req, res, next) => {
  try {
    const { jobTitle, companyName, jobDescription } = req.body;
    if (!jobDescription || jobDescription.trim().length < 40) {
      return res.status(400).json({
        success: false,
        message: 'Please paste at least 40 characters of the job description.'
      });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const matchReport = await analyzeJobDescription({
      userProfile: user,
      jobTitle,
      companyName,
      jobDescription
    });

    res.json({ success: true, matchReport });
  } catch (error) {
    next(error);
  }
};

/* --- Mock Interview & Session Score History --- */
export const getMockQuestion = async (req, res, next) => {
  try {
    const {
      roleTitle,
      interviewType = 'Technical',
      previousQuestions = [],
      lastRoundContext = null
    } = req.body;

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const effectiveRole = roleTitle?.trim() || user.targetRole || 'Full-Stack Software Engineer';
    const questionData = await generateInterviewQuestion({
      userProfile: user,
      roleTitle: effectiveRole,
      interviewType,
      previousQuestions,
      lastRoundContext
    });

    res.json({ success: true, ...questionData });
  } catch (error) {
    next(error);
  }
};

export const gradeMockAnswer = async (req, res, next) => {
  try {
    const {
      sessionId,
      roleTitle,
      interviewType = 'Technical',
      question,
      focusArea,
      difficulty,
      userAnswer
    } = req.body;

    if (!question || !userAnswer || userAnswer.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a substantive answer (at least 10 characters).'
      });
    }

    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const evaluation = await evaluateInterviewAnswer({
      roleTitle: roleTitle || 'Software Engineer',
      interviewType,
      question,
      userAnswer
    });

    const numericScore = Math.min(10, Math.max(0, Number(evaluation.score) || 0));

    const roundEntry = {
      question,
      focusArea: focusArea || '',
      difficulty: difficulty || 'Medium',
      userAnswer,
      score: numericScore,
      verdict: evaluation.verdict,
      whatWentWell: evaluation.whatWentWell || [],
      missingPoints: evaluation.missingPoints || [],
      sampleStrongAnswer: evaluation.sampleStrongAnswer || ''
    };

    let session;
    if (sessionId) {
      session = await InterviewSession.findOne({ _id: sessionId, firebaseUid: req.user.uid });
    }

    if (session) {
      session.rounds.push(roundEntry);
      const total = session.rounds.reduce((acc, r) => acc + (Number(r.score) || 0), 0);
      session.averageScore = Number((total / session.rounds.length).toFixed(1));
      await session.save();
    } else {
      session = await InterviewSession.create({
        userId: user._id,
        firebaseUid: req.user.uid,
        roleTitle: roleTitle || 'Software Engineer',
        interviewType,
        averageScore: numericScore,
        rounds: [roundEntry]
      });
    }

    res.json({ success: true, evaluation, session });
  } catch (error) {
    next(error);
  }
};

export const getInterviewHistory = async (req, res, next) => {
  try {
    const sessions = await InterviewSession.find({ firebaseUid: req.user.uid })
      .sort({ createdAt: -1 })
      .limit(12);
    res.json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

export const generateResumeEnhancement = async (req, res, next) => {
  try {
    const { type, targetRole, draftText } = req.body;
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    const aiResult = await generateResumeContent({
      type: type || 'summary',
      userProfile: user,
      targetRole,
      draftText
    });

    res.json({ success: true, result: aiResult });
  } catch (error) {
    next(error);
  }
};