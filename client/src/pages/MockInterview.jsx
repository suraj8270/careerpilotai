import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Mic,
  MicOff,
  Volume2,
  History
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

export default function MockInterview() {
  const { dbUser } = useAuth();
  const [customRoleTitle, setCustomRoleTitle] = useState(null);
  const roleTitle = customRoleTitle ?? (dbUser?.targetRole || 'Full-Stack Developer');
  const [interviewType, setInterviewType] = useState('Technical');
  const [sessionId, setSessionId] = useState(null);
  const [history, setHistory] = useState([]);

  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [previousQuestions, setPreviousQuestions] = useState([]);
  const [lastRoundContext, setLastRoundContext] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [grading, setGrading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);

  const refreshHistory = async () => {
    try {
      const { data } = await api.get('/ai/interview/history');
      if (data.sessions) setHistory(data.sessions);
    } catch (err) {
      console.error('Failed to fetch interview history:', err);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const fetchInitialHistory = async () => {
      try {
        const { data } = await api.get('/ai/interview/history');
        if (!cancelled && data.sessions) {
          setHistory(data.sessions);
        }
      } catch (err) {
        console.error('Failed to fetch interview history:', err);
      }
    };
    fetchInitialHistory();

    return () => {
      cancelled = true;
      recognitionRef.current?.stop();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const resetSession = () => {
    setSessionId(null);
    setPreviousQuestions([]);
    setLastRoundContext(null);
    setCurrentQuestion(null);
    setEvaluation(null);
    setUserAnswer('');
    setShowHint(false);
  };

  const speakQuestion = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice recognition is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      setUserAnswer((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const fetchNextQuestion = async () => {
    setError('');
    setEvaluation(null);
    setUserAnswer('');
    setShowHint(false);
    setLoadingQuestion(true);

    try {
      const { data } = await api.post('/ai/interview/question', {
        roleTitle,
        interviewType,
        previousQuestions,
        lastRoundContext
      });
      setCurrentQuestion(data);
      setPreviousQuestions((prev) => [...prev, data.question]);
      speakQuestion(data.question);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate interview question.');
    } finally {
      setLoadingQuestion(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!currentQuestion) return;
    if (userAnswer.trim().length < 10) {
      setError('Please provide a substantive answer (at least 10 characters).');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }

    setError('');
    setGrading(true);

    try {
      const { data } = await api.post('/ai/interview/evaluate', {
        sessionId,
        roleTitle,
        interviewType,
        question: currentQuestion.question,
        focusArea: currentQuestion.focusArea,
        difficulty: currentQuestion.difficulty,
        userAnswer
      });
      setEvaluation(data.evaluation);
      if (data.session?._id) setSessionId(data.session._id);
      setLastRoundContext({
        question: currentQuestion.question,
        userAnswer,
        score: data.evaluation.score
      });
      refreshHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to evaluate answer.');
    } finally {
      setGrading(false);
    }
  };

  return (
    <AppLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Interview Arena */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-medium text-[#F4EDE0]">
              Voice-Enabled AI Mock Interview
            </h1>
            <p className="text-xs sm:text-sm text-[#F4EDE0]/70">
              Speak or type your answers—AI adapts with dynamic follow-up questions and saves your scorecards
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs text-[#F4EDE0]/75 mb-1.5">Target Role</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => {
                  setCustomRoleTitle(e.target.value);
                  if (sessionId) resetSession();
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#F4EDE0]/75 mb-1.5">Interview Round</label>
              <select
                value={interviewType}
                onChange={(e) => {
                  setInterviewType(e.target.value);
                  if (sessionId) resetSession();
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
              >
                <option>Technical</option>
                <option>Behavioral (STAR)</option>
                <option>System Design &amp; Architecture</option>
              </select>
            </div>

            <button
              type="button"
              onClick={fetchNextQuestion}
              disabled={loadingQuestion}
              className="accent-10-btn w-full py-2.5 px-4 rounded-full text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {loadingQuestion
                ? 'Preparing...'
                : currentQuestion
                ? 'Next / Follow-Up ↗'
                : 'Start Interview ↗'}
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-[#FF6B5B]/15 border border-[#FF6B5B]/40 text-sm">
              {error}
            </div>
          )}

          {currentQuestion && (
            <div className="glass-card rounded-3xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#FF6B5B]/20 text-[#FF6B5B]">
                    {currentQuestion.focusArea}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs bg-[#F4EDE0]/10 text-[#F4EDE0]">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakQuestion(currentQuestion.question)}
                    className="text-xs text-[#F4EDE0]/80 hover:text-[#FF6B5B] inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs text-[#FF6B5B] inline-flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showHint ? 'Hide Hint' : 'Hint'}
                  </button>
                </div>
              </div>

              <p className="text-base sm:text-lg font-medium text-[#F4EDE0] leading-relaxed">
                {currentQuestion.question}
              </p>

              {showHint && (
                <div className="p-3.5 rounded-2xl bg-[#14213D]/70 border border-[#FF6B5B]/30 text-xs text-[#F4EDE0]/85">
                  <span className="font-semibold text-[#FF6B5B]">Hint:</span> {currentQuestion.hint}
                </div>
              )}

              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <textarea
                  rows={5}
                  required
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Click 'Speak Answer' to dictate with your microphone or type your response..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition ${
                      listening
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-[#F4EDE0] text-[#14213D]'
                    }`}
                  >
                    {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    {listening ? 'Stop Recording' : 'Speak Answer'}
                  </button>

                  <button
                    type="submit"
                    disabled={grading || !userAnswer.trim()}
                    className="accent-10-btn px-6 py-2.5 rounded-full text-xs sm:text-sm disabled:opacity-50"
                  >
                    {grading ? 'Grading Response...' : 'Submit for AI Grading ↗'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {evaluation && (
            <div className="glass-card rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#FF6B5B] font-semibold">
                    Interviewer Feedback
                  </span>
                  <h3 className="text-lg font-semibold text-[#F4EDE0] mt-0.5">
                    {evaluation.verdict}
                  </h3>
                </div>
                <div className="px-5 py-2.5 rounded-2xl cream-surface text-center">
                  <span className="text-2xl font-bold text-[#14213D]">{evaluation.score}/10</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#14213D]/65 border border-[#F4EDE0]/15 space-y-2">
                  <p className="font-semibold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> What Went Well
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[#F4EDE0]/85">
                    {evaluation.whatWentWell?.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#14213D]/65 border border-[#F4EDE0]/15 space-y-2">
                  <p className="font-semibold text-[#FF6B5B] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> What to Strengthen
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[#F4EDE0]/85">
                    {evaluation.missingPoints?.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#14213D]/80 border border-[#F4EDE0]/20 space-y-1.5 text-xs">
                <p className="font-semibold text-[#FF6B5B]">Sample Strong Answer</p>
                <p className="text-[#F4EDE0]/90 leading-relaxed">{evaluation.sampleStrongAnswer}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Saved Interview Scorecards */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="glass-card rounded-3xl p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4EDE0]/75 flex items-center gap-2">
              <History className="w-4 h-4 text-[#FF6B5B]" /> Past Scorecards ({history.length})
            </h3>

            {history.length === 0 ? (
              <p className="text-xs text-[#F4EDE0]/60">
                Completed rounds are automatically saved here so you can track your improvement.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item._id}
                    className="p-3.5 rounded-2xl bg-[#14213D]/65 border border-[#F4EDE0]/15 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F4EDE0] truncate">
                        {item.roleTitle}
                      </p>
                      <p className="text-[11px] text-[#F4EDE0]/60">
                        {item.interviewType} • {item.rounds?.length || 1} Qs
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FF6B5B]/20 text-[#FF6B5B] shrink-0">
                      {item.averageScore}/10
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}