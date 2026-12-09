import { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  BotMessageSquare,
  FileSearch,
  Mic,
  Clock,
  Compass,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  LineChart,
  Line
} from 'recharts';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import CursorOrb from './components/CursorOrb';
import api from './services/api';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ProfileBuilder = lazy(() => import('./pages/ProfileBuilder'));
const MentorChat = lazy(() => import('./pages/MentorChat'));
const ResumeAnalyzer = lazy(() => import('./pages/ResumeAnalyzer'));
const MockInterview = lazy(() => import('./pages/MockInterview'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center canvas-60 text-[#F4EDE0]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-[3px] border-[#FF6B5B] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs tracking-wide text-[#F4EDE0]/70">Loading workspace...</p>
      </div>
    </div>
  );
}

function Landing() {
  const { firebaseUser } = useAuth();

  return (
    <div className="canvas-60 text-[#F4EDE0] flex flex-col justify-between overflow-hidden">
      <CursorOrb initialYRatio={0.4} />
      <div className="fluted-overlay" />

      <div className="relative z-10 min-h-screen flex flex-col justify-between px-6 sm:px-12 py-6">
        <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight">~ CareerPilot</span>

          <div className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-full glass-card text-xs">
            <span className="px-4 py-1.5 rounded-full bg-[#F4EDE0]/16 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B5B]" /> Career AI
            </span>
            <span className="px-4 py-1.5 text-[#F4EDE0]/75">Analytics</span>
            <span className="px-4 py-1.5 text-[#F4EDE0]/75">ATS Scan</span>
            <span className="px-4 py-1.5 text-[#F4EDE0]/75">Voice Mock</span>
          </div>

          <div className="flex items-center gap-3">
            {firebaseUser ? (
              <Link to="/dashboard" className="accent-10-btn px-5 py-2.5 rounded-full text-xs">
                Open Workspace ↗
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-xs font-medium text-[#F4EDE0]/80 hover:text-white">
                  Sign In
                </Link>
                <Link to="/register" className="accent-10-btn px-5 py-2.5 rounded-full text-xs">
                  Get Started ↗
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center my-auto py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <h1 className="text-4xl sm:text-6xl font-medium tracking-tight leading-[1.08] text-[#F4EDE0]">
              Careers that feel engineered for you.
            </h1>
            <p className="text-[#F4EDE0]/75 text-sm sm:text-base max-w-md leading-relaxed">
              Skill-gap radar analytics, interactive learning milestones, PDF resume scoring, and voice-enabled mock interviews—built for ambitious students.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={firebaseUser ? '/dashboard' : '/register'}
                className="accent-10-btn px-6 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                {firebaseUser ? 'Launch Command Center' : 'Start your analysis'} ↗
              </Link>
              <Link
                to={firebaseUser ? '/dashboard' : '/login'}
                className="text-xs sm:text-sm font-medium text-[#F4EDE0]/85 hover:text-white transition"
              >
                Explore AI suite ↗
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -5 }}
            className="lg:col-span-5 glass-card rounded-3xl p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between text-xs text-[#F4EDE0]/70 px-1">
              <span className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#FF6B5B]" /> AI Career OS • Gemini 3.5
              </span>
              <span className="w-8 h-1 rounded-full bg-[#F4EDE0]/30" />
            </div>

            <div className="p-4 rounded-2xl bg-[#14213D]/60 border border-[#F4EDE0]/15 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F4EDE0]">Skill Radar &amp; Role Fit</span>
                <span className="text-[#F4EDE0]/70">94% match</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-[10px] text-[#F4EDE0]/60">Readiness</p>
                  <p className="text-lg font-semibold text-[#F4EDE0]">Visualized</p>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] bg-[#F4EDE0]/10 text-[#F4EDE0]/85">
                  Recharts
                </span>
                <div className="text-right">
                  <p className="text-[10px] text-[#F4EDE0]/60">Roadmap</p>
                  <p className="text-lg font-semibold text-[#F4EDE0]">Exportable</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#14213D]/60 border border-[#F4EDE0]/15 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F4EDE0]">Voice Mock &amp; ATS Scan</span>
                <span className="text-[#F4EDE0]/70">Live AI</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-[10px] text-[#F4EDE0]/60">PDF Resume</p>
                  <p className="text-lg font-semibold text-[#F4EDE0]">Instant</p>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] bg-[#F4EDE0]/10 text-[#F4EDE0]/85">
                  Mic + TTS
                </span>
                <div className="text-right">
                  <p className="text-[10px] text-[#F4EDE0]/60">Feedback</p>
                  <p className="text-lg font-semibold text-[#F4EDE0]">Saved</p>
                </div>
              </div>
            </div>

            <div>
              <span className="inline-block accent-10-btn px-4 py-1.5 rounded-full text-xs">
                Full-stack student career suite
              </span>
            </div>
          </motion.div>
        </main>

        <footer className="max-w-6xl w-full mx-auto grid grid-cols-2 sm:grid-cols-5 gap-6 pt-6 border-t border-[#F4EDE0]/15 text-xs">
          <div className="space-y-1.5 relative pt-2">
            <div className="absolute -top-[25px] left-0 w-24 h-0.5 bg-[#FF6B5B]" />
            <p className="text-[#FF6B5B] font-medium">Visual Analytics</p>
            <p className="text-[#F4EDE0]/65">Radar &amp; score trends</p>
          </div>
          <div className="space-y-1.5 pt-2">
            <p className="text-[#F4EDE0] font-medium">Interactive Roadmaps</p>
            <p className="text-[#F4EDE0]/65">Saved to MongoDB</p>
          </div>
          <div className="space-y-1.5 pt-2">
            <p className="text-[#F4EDE0] font-medium">Saved AI Mentor</p>
            <p className="text-[#F4EDE0]/65">Multi-session history</p>
          </div>
          <div className="space-y-1.5 pt-2">
            <p className="text-[#F4EDE0] font-medium">PDF ATS Scanner</p>
            <p className="text-[#F4EDE0]/65">Keyword &amp; bullet fixes</p>
          </div>
          <div className="space-y-1.5 pt-2">
            <p className="text-[#F4EDE0] font-medium">Voice Interviews</p>
            <p className="text-[#F4EDE0]/65">Speech &amp; follow-ups</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Dashboard() {
  const { dbUser, firebaseUser } = useAuth();
  const [analysis, setAnalysis] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchDashboardData = async () => {
      try {
        const [latestRes, historyRes] = await Promise.all([
          api.get('/ai/latest'),
          api.get('/ai/interview/history')
        ]);
        if (!cancelled) {
          if (latestRes.data.analysis) setAnalysis(latestRes.data.analysis);
          if (historyRes.data.sessions) setInterviewHistory(historyRes.data.sessions);
        }
      } catch (err) {
        console.error('Could not load dashboard data:', err);
      }
    };
    if (firebaseUser) fetchDashboardData();
    return () => {
      cancelled = true;
    };
  }, [firebaseUser]);

  const handleRunAnalysis = async () => {
    setAiError('');
    setAnalyzing(true);
    try {
      const { data } = await api.post('/ai/analyze');
      setAnalysis(data.analysis);
    } catch (err) {
      setAiError(err.response?.data?.message || 'AI analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleTogglePhase = async (phaseIndex) => {
    if (!analysis?._id) return;
    const previous = analysis;
    setAnalysis({
      ...analysis,
      recommendedRoadmap: analysis.recommendedRoadmap.map((step, i) =>
        i === phaseIndex ? { ...step, completed: !step.completed } : step
      )
    });
    try {
      const { data } = await api.patch('/ai/roadmap/toggle', {
        analysisId: analysis._id,
        phaseIndex
      });
      setAnalysis(data.analysis);
    } catch (err) {
      setAnalysis(previous);
      console.error('Failed to update roadmap milestone:', err);
    }
  };

  const handleExportMarkdown = () => {
    if (!analysis) return;
    const lines = [
      `# CareerPilot AI Report — ${dbUser?.name || 'Student'}`,
      `**Overall Readiness Score:** ${analysis.overallReadinessScore}%`,
      `\n## Executive Summary\n${analysis.executiveSummary}`,
      `\n## Top Career Matches`,
      ...(analysis.careerMatches || []).map(
        (m, i) =>
          `### ${i + 1}. ${m.roleTitle} (${m.matchScore}% Fit)\n- **Why It Fits:** ${m.whyItFits}\n- **Matched Skills:** ${(m.matchedSkills || []).join(', ')}\n- **Skill Gaps:** ${(m.missingSkills || []).join(', ')}\n- **Compensation:** ${m.averageSalaryRange || 'N/A'}`
      ),
      `\n## Learning Roadmap`,
      ...(analysis.recommendedRoadmap || []).map(
        (r) =>
          `- [${r.completed ? 'x' : ' '}] **${r.phase}** (${r.duration}): ${(r.focusTopics || []).join(', ')} — *Capstone:* ${r.projectIdea}`
      )
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareerPilot-Report-${(dbUser?.name || 'Student').replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completedPhases =
    analysis?.recommendedRoadmap?.filter((step) => step.completed).length || 0;
  const totalPhases = analysis?.recommendedRoadmap?.length || 0;
  const roadmapPercent = totalPhases ? Math.round((completedPhases / totalPhases) * 100) : 0;

  const skillRadarData = (dbUser?.skills || []).slice(0, 7).map((s) => ({
    skill: s.name,
    score: s.level === 'Advanced' ? 95 : s.level === 'Intermediate' ? 70 : 45
  }));

  const roleBarData = (analysis?.careerMatches || []).map((m) => {
    const title = m.roleTitle || 'Role';
    return {
      role: title.length > 18 ? title.slice(0, 18) + '…' : title,
      fit: m.matchScore
    };
  });

  const interviewTrendData = [...interviewHistory]
    .reverse()
    .map((s, idx) => ({
      session: `#${idx + 1}`,
      score: s.averageScore
    }));

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Hero Header + Floating Glass Readiness Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs glass-card text-[#F4EDE0]/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B5B]" />
              {dbUser?.education?.degree || 'Student'} • {dbUser?.weeklyHoursAvailable || 10} hrs/week
            </span>

            <h1 className="text-3xl sm:text-5xl font-medium tracking-tight leading-tight text-[#F4EDE0]">
              Welcome back, {dbUser?.name?.split(' ')[0] || 'Explorer'}.
            </h1>

            <p className="text-sm text-[#F4EDE0]/75 max-w-lg leading-relaxed">
              {analysis?.executiveSummary ||
                'Run your AI career evaluation to map your current skill stack to high-growth roles and generate a step-by-step roadmap.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {dbUser?.onboardingCompleted ? (
                <button
                  onClick={handleRunAnalysis}
                  disabled={analyzing}
                  className="accent-10-btn px-6 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {analyzing
                    ? 'Generating AI Report...'
                    : analysis
                    ? 'Refresh AI Analysis ↗'
                    : 'Generate AI Analysis ↗'}
                </button>
              ) : (
                <Link
                  to="/profile"
                  className="accent-10-btn px-6 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  Complete Skill Profile ↗
                </Link>
              )}

              {analysis && (
                <button
                  onClick={handleExportMarkdown}
                  className="px-4 py-2.5 rounded-full text-xs font-medium glass-card text-[#F4EDE0] inline-flex items-center gap-1.5 hover:border-[#FF6B5B]/50"
                >
                  <Download className="w-3.5 h-3.5 text-[#FF6B5B]" /> Export .MD
                </button>
              )}
            </div>
          </div>

          {/* Right Floating Glass Command Widget */}
          <motion.div
            whileHover={{ y: -5 }}
            className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between text-xs text-[#F4EDE0]/75">
              <span>Career Readiness Index</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B5B]/20 text-[#FF6B5B] font-semibold">
                {analysis ? 'Active Report' : 'Pending Scan'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-[#14213D]/65 border border-[#F4EDE0]/15 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#F4EDE0]/65">Overall Readiness</p>
                <p className="text-4xl font-semibold text-[#F4EDE0] mt-1">
                  {analysis ? `${analysis.overallReadinessScore}%` : '--'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#F4EDE0]/65">Top Role Fit</p>
                <p className="text-sm font-semibold text-[#FF6B5B] mt-1">
                  {analysis?.careerMatches?.[0]?.roleTitle || 'Add Skills First'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Link
                to="/mentor"
                className="p-3 rounded-2xl bg-[#14213D]/55 hover:bg-[#FF6B5B]/20 border border-[#F4EDE0]/12 transition text-center space-y-1"
              >
                <BotMessageSquare className="w-4 h-4 text-[#FF6B5B] mx-auto" />
                <p className="text-[11px] font-medium text-[#F4EDE0]">AI Mentor</p>
              </Link>
              <Link
                to="/resume"
                className="p-3 rounded-2xl bg-[#14213D]/55 hover:bg-[#FF6B5B]/20 border border-[#F4EDE0]/12 transition text-center space-y-1"
              >
                <FileSearch className="w-4 h-4 text-[#FF6B5B] mx-auto" />
                <p className="text-[11px] font-medium text-[#F4EDE0]">PDF Scan</p>
              </Link>
              <Link
                to="/interview"
                className="p-3 rounded-2xl bg-[#14213D]/55 hover:bg-[#FF6B5B]/20 border border-[#F4EDE0]/12 transition text-center space-y-1"
              >
                <Mic className="w-4 h-4 text-[#FF6B5B] mx-auto" />
                <p className="text-[11px] font-medium text-[#F4EDE0]">Interview</p>
              </Link>
            </div>
          </motion.div>
        </div>

        {aiError && (
          <div className="p-4 rounded-2xl bg-[#FF6B5B]/15 border border-[#FF6B5B]/40 text-[#F4EDE0] text-sm">
            {aiError}
          </div>
        )}

        {/* Recharts Visual Analytics Row */}
        {(skillRadarData.length >= 3 || roleBarData.length > 0 || interviewTrendData.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {skillRadarData.length >= 3 && (
              <motion.div whileHover={{ y: -4 }} className="glass-card rounded-3xl p-5 min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4EDE0]/75 mb-2">
                  Skill Stack Radar
                </h3>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={skillRadarData}>
                      <PolarGrid stroke="rgba(244,237,224,0.18)" />
                      <PolarAngleAxis
                        dataKey="skill"
                        tick={{ fill: '#F4EDE0', fontSize: 10 }}
                      />
                      <Radar
                        name="Proficiency"
                        dataKey="score"
                        stroke="#FF6B5B"
                        fill="#FF6B5B"
                        fillOpacity={0.35}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {roleBarData.length > 0 && (
              <motion.div whileHover={{ y: -4 }} className="glass-card rounded-3xl p-5 min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4EDE0]/75 mb-2">
                  Career Fit Comparison (%)
                </h3>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={roleBarData} layout="vertical" margin={{ left: 10, right: 16 }}>
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis
                        type="category"
                        dataKey="role"
                        width={110}
                        tick={{ fill: '#F4EDE0', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#14213D',
                          borderColor: 'rgba(244,237,224,0.2)',
                          borderRadius: '12px',
                          color: '#F4EDE0',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="fit" fill="#FF6B5B" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            <motion.div whileHover={{ y: -4 }} className="glass-card rounded-3xl p-5 min-w-0 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4EDE0]/75">
                  Mock Interview Trend
                </h3>
                <span className="text-xs font-bold text-[#FF6B5B]">
                  {interviewTrendData.length} Sessions
                </span>
              </div>
              {interviewTrendData.length > 0 ? (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={interviewTrendData}>
                      <XAxis dataKey="session" tick={{ fill: '#F4EDE0', fontSize: 10 }} />
                      <YAxis domain={[0, 10]} tick={{ fill: '#F4EDE0', fontSize: 10 }} width={24} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#14213D',
                          borderColor: 'rgba(244,237,224,0.2)',
                          borderRadius: '12px',
                          color: '#F4EDE0',
                          fontSize: '12px'
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#F4EDE0"
                        strokeWidth={2.5}
                        dot={{ fill: '#FF6B5B', r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="my-auto text-center py-6 space-y-2">
                  <p className="text-xs text-[#F4EDE0]/65">No mock sessions recorded yet.</p>
                  <Link to="/interview" className="inline-block text-xs text-[#FF6B5B] underline">
                    Start your first practice round →
                  </Link>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Top 3 Career Matches & Interactive Roadmap */}
        {analysis && (
          <div className="space-y-8">
            <div>
              <h3 className="text-base font-semibold text-[#F4EDE0] mb-4">
                Top Recommended Career Paths
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {analysis.careerMatches?.map((match, idx) => (
                  <motion.div
                    key={`${match.roleTitle}-${idx}`}
                    whileHover={{ y: -5 }}
                    className="glass-card rounded-3xl p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F4EDE0] text-[#14213D]">
                          #{idx + 1} Match
                        </span>
                        <span className="text-sm font-bold text-[#FF6B5B]">
                          {match.matchScore}% Fit
                        </span>
                      </div>

                      <h4 className="text-lg font-semibold text-[#F4EDE0]">{match.roleTitle}</h4>
                      <p className="text-xs text-[#F4EDE0]/75 leading-relaxed">{match.whyItFits}</p>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F4EDE0]/60 mb-1.5">
                          Matched Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {match.matchedSkills?.map((s) => (
                            <span
                              key={s}
                              className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#F4EDE0]/12 text-[#F4EDE0] border border-[#F4EDE0]/20"
                            >
                              ✓ {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B5B] mb-1.5">
                          Skill Gaps to Bridge
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {match.missingSkills?.map((s) => (
                            <span
                              key={s}
                              className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#FF6B5B]/15 text-[#F4EDE0] border border-[#FF6B5B]/35"
                            >
                              + {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F4EDE0]/15 text-xs text-[#F4EDE0]/75 space-y-1">
                      <p className="font-semibold text-[#F4EDE0]">{match.averageSalaryRange}</p>
                      <p>{match.growthOutlook}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Interactive Learning Roadmap */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#F4EDE0]">
                    Interactive Learning Roadmap ({analysis.careerMatches?.[0]?.roleTitle})
                  </h3>
                  <p className="text-xs text-[#F4EDE0]/65">
                    Click any milestone card to check it off and persist progress
                  </p>
                </div>
                <span className="accent-10-btn px-3.5 py-1 rounded-full text-xs">
                  {completedPhases}/{totalPhases} Completed ({roadmapPercent}%)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {analysis.recommendedRoadmap?.map((step, idx) => (
                  <motion.div
                    key={`${step.phase}-${idx}`}
                    whileHover={{ y: -4 }}
                    onClick={() => handleTogglePhase(idx)}
                    className={`cursor-pointer rounded-3xl p-6 space-y-3 transition ${
                      step.completed ? 'cream-surface' : 'glass-card'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {step.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-[#FF6B5B] shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#F4EDE0]/45 shrink-0" />
                        )}
                        <h4
                          className={`font-semibold text-sm ${
                            step.completed ? 'line-through text-[#14213D]/70' : 'text-[#F4EDE0]'
                          }`}
                        >
                          {step.phase}
                        </h4>
                      </div>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0 font-medium ${
                          step.completed
                            ? 'bg-[#14213D] text-[#F4EDE0]'
                            : 'bg-[#F4EDE0]/12 text-[#F4EDE0]'
                        }`}
                      >
                        <Clock className="w-3 h-3" /> {step.duration}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pl-7">
                      {step.focusTopics?.map((topic) => (
                        <span
                          key={topic}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                            step.completed
                              ? 'bg-[#14213D]/10 text-[#14213D]'
                              : 'bg-[#14213D]/60 text-[#F4EDE0] border border-[#F4EDE0]/15'
                          }`}
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    <p
                      className={`text-xs pl-7 ${
                        step.completed ? 'text-[#14213D]/80' : 'text-[#F4EDE0]/75'
                      }`}
                    >
                      <span className="font-semibold">Capstone Project:</span> {step.projectIdea}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileBuilder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor"
              element={
                <ProtectedRoute>
                  <MentorChat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resume"
              element={
                <ProtectedRoute>
                  <ResumeAnalyzer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interview"
              element={
                <ProtectedRoute>
                  <MockInterview />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}