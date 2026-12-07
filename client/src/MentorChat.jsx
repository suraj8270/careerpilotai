import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const QUICK_PROMPTS = [
  'Which projects should I build first to stand out for internships?',
  'Give me a 30-day DSA + development study schedule.',
  'How do I prepare for technical interviews for my top career match?',
  'Review my current skill set and tell me my #1 bottleneck.'
];

export default function MentorChat() {
  const { dbUser, logout } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi ${dbUser?.name || 'there'}! I'm your CareerPilot AI Mentor. I already have your skills and career goals loaded—ask me anything about projects, interview prep, internships, or your learning roadmap.`
    }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    const updatedMessages = [...messages, { role: 'user', content: clean }];
    setMessages(updatedMessages);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', { messages: updatedMessages });
      setMessages([...updatedMessages, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages([
        ...updatedMessages,
        {
          role: 'assistant',
          content: err.response?.data?.message || 'Sorry, I encountered an error. Please try again.'
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-lg font-bold text-indigo-400">
            CareerPilot AI
          </Link>
          <nav className="hidden sm:flex items-center gap-4 text-sm">
            <Link to="/dashboard" className="text-slate-400 hover:text-white">
              Dashboard
            </Link>
            <Link to="/mentor" className="text-white font-medium">
              AI Mentor
            </Link>
            <Link to="/resume" className="text-slate-400 hover:text-white">
              Resume Analyzer
            </Link>
          </nav>
        </div>
        <button
          onClick={logout}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700"
        >
          Logout
        </button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              disabled={sending}
              className="text-xs px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition text-left"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat Feed */}
        <div className="flex-1 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-4 min-h-[420px]">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 border border-slate-800 text-slate-200'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="text-xs text-indigo-400 animate-pulse">CareerPilot AI is thinking...</div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your career mentor anything..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium transition"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
}