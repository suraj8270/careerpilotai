import { GoogleGenAI } from '@google/genai';

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in server/.env');
  }
  return new GoogleGenAI({ apiKey });
};

const MODELS_FALLBACK = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash-lite'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isFallbackEligibleError = (err) => {
  const status = err?.status || err?.code;
  const msg = String(err?.message || '');
  return (
    status === 503 ||
    status === 429 ||
    status === 404 ||
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('404') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('high demand')
  );
};

const parseJsonResponse = (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Gemini returned an empty response.');
  }
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
};

const generateWithRetry = async (ai, { contents, config }) => {
  let lastError;

  for (const model of MODELS_FALLBACK) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config
        });
        return response.text;
      } catch (err) {
        lastError = err;
        const status = err?.status || err?.code;
        if (!isFallbackEligibleError(err)) {
          throw err;
        }
        // Skip retrying the same unavailable model on 404; fall through to next model
        if (status === 404 || String(err?.message || '').includes('NOT_FOUND')) {
          break;
        }
        await sleep(800 * attempt);
      }
    }
  }

  throw lastError;
};

export const generateCareerAnalysis = async (userProfile) => {
  const ai = getClient();

  const prompt = `
You are CareerPilot AI, an expert career architect and technical mentor for university students and early-career professionals.
Analyze the following student profile and return a structured JSON career evaluation.

Student Profile:
- Name: ${userProfile.name}
- Education: ${userProfile.education?.degree || 'N/A'} in ${userProfile.education?.branch || 'N/A'} (${userProfile.education?.yearOfStudy || 'N/A'})
- Current Skills: ${
    userProfile.skills?.length
      ? userProfile.skills.map((s) => `${s.name} (${s.level})`).join(', ')
      : 'None listed'
  }
- Career Interests: ${userProfile.interests?.join(', ') || 'General Tech'}
- Target Role: ${userProfile.targetRole || 'Not specified'}
- Career Goal: ${userProfile.careerGoal || 'Not specified'}
- Weekly Study Hours Available: ${userProfile.weeklyHoursAvailable || 10} hours/week

Return ONLY valid JSON matching this exact structure:
{
  "overallReadinessScore": 72,
  "executiveSummary": "2-3 sentence personalized assessment of their current strengths and immediate opportunity.",
  "careerMatches": [
    {
      "roleTitle": "Role Name",
      "matchScore": 88,
      "summary": "Brief description of the role.",
      "whyItFits": "Specific explanation tying their existing skills and interests to this role.",
      "matchedSkills": ["Skill 1", "Skill 2"],
      "missingSkills": ["Skill A", "Skill B", "Skill C"],
      "averageSalaryRange": "₹6 LPA – ₹14 LPA (Entry-Level India / Global Remote)",
      "growthOutlook": "High demand across product & SaaS teams"
    }
  ],
  "recommendedRoadmap": [
    {
      "phase": "Phase 1: Core Foundations",
      "duration": "Weeks 1–3",
      "focusTopics": ["Topic 1", "Topic 2"],
      "projectIdea": "Concrete hands-on portfolio project to build in this phase"
    }
  ]
}

Rules:
- Provide exactly 3 careerMatches ordered from highest matchScore to lowest (between 60 and 98).
- Provide a 4-phase recommendedRoadmap tailored to their #1 career match and calibrated to ${userProfile.weeklyHoursAvailable || 10} hours/week.
- Be realistic, encouraging, and concrete.
`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.4
    }
  });

  return parseJsonResponse(text);
};

const buildMentorPrompt = ({ userProfile, latestAnalysis, messages }) => {
  const systemContext = `
You are CareerPilot AI Mentor—a sharp, natural, human-sounding career coach helping ${userProfile.name}.

Background context (use silently to personalize advice—NEVER dump or recite their entire profile back to them unless asked):
- Education: ${userProfile.education?.degree || 'N/A'} in ${userProfile.education?.branch || 'N/A'} (${userProfile.education?.yearOfStudy || 'N/A'})
- Skills: ${userProfile.skills?.map((s) => `${s.name} (${s.level})`).join(', ') || 'None'}
- Target Role: ${userProfile.targetRole || latestAnalysis?.careerMatches?.[0]?.roleTitle || 'Tech Role'}
- Top AI Match: ${latestAnalysis?.careerMatches?.[0]?.roleTitle || 'Not analyzed yet'}
- Skill Gaps: ${latestAnalysis?.careerMatches?.[0]?.missingSkills?.join(', ') || 'None identified yet'}

Response length rules (STRICT):
1. If the student sends a casual greeting or short message (e.g., "hi", "hello", "hey", "thanks"), reply in 1–2 short, friendly sentences max (under 30 words) and ask what they want to work on today. Do NOT list roadmaps or recite their skills.
2. For specific questions, keep answers concise, practical, and under 150 words unless they explicitly ask for a full plan or detailed breakdown.
`;

  const conversationHistory = messages
    .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`)
    .join('\n\n');

  return `${systemContext}\n\nConversation:\n${conversationHistory}\n\nMentor:`;
};

export const chatWithCareerMentor = async ({ userProfile, latestAnalysis, messages }) => {
  const ai = getClient();
  const contents = buildMentorPrompt({ userProfile, latestAnalysis, messages });

  return await generateWithRetry(ai, {
    contents,
    config: {
      temperature: 0.6,
      maxOutputTokens: 500
    }
  });
};

export const streamCareerMentor = async ({ userProfile, latestAnalysis, messages, onChunk }) => {
  const ai = getClient();
  const contents = buildMentorPrompt({ userProfile, latestAnalysis, messages });

  for (const model of MODELS_FALLBACK) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          temperature: 0.6,
          maxOutputTokens: 500
        }
      });

      for await (const chunk of responseStream) {
        if (chunk.text) {
          onChunk(chunk.text);
        }
      }
      return;
    } catch (err) {
      if (!isFallbackEligibleError(err)) throw err;
    }
  }

  throw new Error('All Gemini models are temporarily busy. Please try again in a few seconds.');
};

export const analyzeResumeText = async ({ userProfile, targetRole, resumeText }) => {
  const ai = getClient();

  const prompt = `
You are an expert technical recruiter and ATS resume reviewer.
Evaluate the following resume text against the student's target role: "${targetRole || userProfile.targetRole || 'Software Engineer'}".

Resume Text:
"""
${resumeText.slice(0, 12000)}
"""

Return ONLY valid JSON matching this exact structure:
{
  "atsScore": 76,
  "verdict": "2-sentence summary of the resume's overall strength and readiness.",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "improvements": ["Actionable fix 1", "Actionable fix 2", "Actionable fix 3"],
  "missingKeywords": ["Keyword 1", "Keyword 2", "Keyword 3"],
  "bulletRewrites": [
    {
      "before": "Weak or generic line from the resume (or typical example if none found)",
      "after": "High-impact XYZ-formula bullet point with metrics and action verbs"
    }
  ]
}
`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.3
    }
  });

  return parseJsonResponse(text);
};

export const analyzeJobDescription = async ({ userProfile, jobTitle, companyName, jobDescription }) => {
  const ai = getClient();

  const prompt = `
You are an elite technical career strategist. Compare the student's profile against this real job posting and generate a tailored application package.

Student Profile:
- Name: ${userProfile.name}
- Education: ${userProfile.education?.degree || 'N/A'} in ${userProfile.education?.branch || 'N/A'} (${userProfile.education?.yearOfStudy || 'N/A'})
- Skills: ${userProfile.skills?.map((s) => `${s.name} (${s.level})`).join(', ') || 'General Software Development'}
- Career Goal: ${userProfile.careerGoal || 'Software Engineering Role'}

Target Job:
- Role: ${jobTitle || 'Target Role'}
- Company: ${companyName || 'Target Company'}
- Job Description:
"""
${jobDescription.slice(0, 10000)}
"""

Return ONLY valid JSON matching this exact structure:
{
  "matchPercentage": 82,
  "fitVerdict": "2-sentence realistic assessment of their competitiveness for this exact role.",
  "matchingQualifications": ["Qualification 1", "Qualification 2", "Qualification 3"],
  "missingRequirements": ["Missing skill/keyword 1", "Missing skill/keyword 2"],
  "resumeTweaks": [
    "Specific bullet or keyword change to add before applying",
    "Second concrete resume customization tip"
  ],
  "tailoredCoverLetter": "A crisp, high-converting 3-paragraph cover letter tailored to ${companyName || 'the company'} and ${jobTitle || 'this role'} highlighting ${userProfile.name}'s exact skills."
}
`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.4
    }
  });

  return parseJsonResponse(text);
};

export const generateInterviewQuestion = async ({
  userProfile,
  roleTitle,
  interviewType,
  previousQuestions = [],
  lastRoundContext = null
}) => {
  const ai = getClient();

  const followUpInstruction = lastRoundContext
    ? `The candidate just answered: "${lastRoundContext.question}" with: "${lastRoundContext.userAnswer}" (Score: ${lastRoundContext.score}/10). Either ask a sharp, realistic follow-up probing deeper into their answer OR move to the next core competency.`
    : 'Start with a strong foundational question.';

  const prompt = `
You are a senior technical interviewer conducting a ${interviewType} interview for the role of "${roleTitle}".
Candidate Skills: ${userProfile.skills?.map((s) => `${s.name} (${s.level})`).join(', ') || 'General Programming'}
Previously asked questions: ${previousQuestions.length ? previousQuestions.join(' | ') : 'None'}
${followUpInstruction}

Generate ONE realistic, fresh interview question.
Return ONLY valid JSON:
{
  "question": "The interview question text",
  "difficulty": "Easy | Medium | Hard",
  "focusArea": "Short topic tag (e.g., REST APIs, React State, Follow-Up Probe, STAR Behavioral)",
  "hint": "A brief 1-sentence nudge on what a strong answer covers without giving away the answer"
}
`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.7
    }
  });

  return parseJsonResponse(text);
};

export const evaluateInterviewAnswer = async ({
  roleTitle,
  interviewType,
  question,
  userAnswer
}) => {
  const ai = getClient();

  const prompt = `
You are a senior technical interviewer evaluating a candidate's response for "${roleTitle}" (${interviewType} round).

Question: "${question}"
Candidate's Answer: "${userAnswer}"

Evaluate fairly and constructively. Return ONLY valid JSON:
{
  "score": 8,
  "verdict": "Strong | Good | Needs Improvement",
  "whatWentWell": ["Point 1", "Point 2"],
  "missingPoints": ["Point 1", "Point 2"],
  "sampleStrongAnswer": "A concise, well-structured model answer demonstrating how a top candidate would respond."
}
`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.3
    }
  });

  return parseJsonResponse(text);
};

export const generateResumeContent = async ({ type, userProfile, targetRole, draftText }) => {
  const ai = getClient();

  const prompt = type === 'summary'
    ? `You are an elite ATS resume writer. Write a compelling, 3-sentence professional summary for a student/candidate.
Target Role: "${targetRole || userProfile.targetRole || 'Software Engineer'}"
Degree: "${userProfile.education?.degree || 'Computer Science'}" in "${userProfile.education?.branch || 'Engineering'}"
Skills: ${userProfile.skills?.map((s) => s.name).join(', ') || 'JavaScript, React, Node.js'}
Draft/Goal: "${draftText || userProfile.careerGoal || 'Seeking a software engineering role'}"

Return ONLY valid JSON:
{
  "summary": "3-sentence impact-driven summary tailored for ATS."
}`
    : `You are an elite ATS resume writer. Convert the following project or work experience bullet points into 3 high-impact XYZ-formula bullets (Accomplished X, measured by Y, by doing Z).
Target Role: "${targetRole || userProfile.targetRole || 'Software Engineer'}"
Input Description/Bullets: "${draftText}"

Return ONLY valid JSON:
{
  "bullets": [
    "High-impact bullet point 1 with metrics and action verbs",
    "High-impact bullet point 2 with technical depth",
    "High-impact bullet point 3 with results"
  ]
}`;

  const text = await generateWithRetry(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      temperature: 0.4
    }
  });

  return parseJsonResponse(text);
};