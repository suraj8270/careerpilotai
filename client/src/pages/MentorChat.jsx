import { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Sparkles, Plus, Trash2, MessageSquare } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

const QUICK_PROMPTS = [
  'Which portfolio project should I build first?',
  'Give me a 30-day DSA + web dev schedule.',
  'What is my #1 skill bottleneck right now?'
];

const buildInitialGreeting = (name) => ({
  role: 'assistant',
  content: `Hey ${name?.split(' ')[0] || 'there'}! What would you like to focus on today—projects, resume, or interview prep?`
});

export default function MentorChat() {
  const { dbUser, firebaseUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [customMessages, setCustomMessages] = useState(null);
  const messages = useMemo(
    () => customMessages ?? [buildInitialGreeting(dbUser?.name)],
    [customMessages, dbUser?.name]
  );
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const refreshSessions = async () => {
    try {
      const { data } = await api.get('/ai/chats');
      if (data.sessions) setSessions(data.sessions);
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const fetchSessions = async () => {
      try {
        const { data } = await api.get('/ai/chats');
        if (!cancelled && data.sessions) {
          setSessions(data.sessions);
        }
      } catch (err) {
        console.error('Failed to load chat sessions:', err);
      }
    };
    fetchSessions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startNewChat = () => {
    if (sending) return;
    setActiveSessionId(null);
    setCustomMessages(null);
  };

  const selectSession = (session) => {
    if (sending) return;
    setActiveSessionId(session._id);
    setCustomMessages(
      session.messages?.length ? session.messages : [buildInitialGreeting(dbUser?.name)]
    );
  };

  const handleDeleteSession = async (e, id) => {
    e.stopPropagation();
    if (sending) return;
    try {
      await api.delete(`/ai/chats/${id}`);
      if (activeSessionId === id) startNewChat();
      refreshSessions();
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const persistSession = async (finalMessages, targetSessionId) => {
    try {
      const validMessages = finalMessages.filter(
        (m) => m && typeof m.content === 'string' && m.content.trim().length > 0
      );
      if (validMessages.length === 0) return;
      const firstUserMsg = validMessages.find((m) => m.role === 'user');
      const { data } = await api.post('/ai/chats', {
        sessionId: targetSessionId,
        title: firstUserMsg ? firstUserMsg.content.slice(0, 42) : 'Career Session',
        messages: validMessages
      });
      if (data.session?._id) setActiveSessionId(data.session._id);
      refreshSessions();
    } catch (err) {
      console.error('Failed to persist chat session:', err);
    }
  };

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    const targetSessionId = activeSessionId;
    const userMsg = { role: 'user', content: clean };
    const updatedMessages = [...messages, userMsg];
    setCustomMessages([...updatedMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setSending(true);

    let streamedReply = '';

    const processSseEvent = (rawEvent) => {
      const dataLines = rawEvent
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data: '))
        .map((line) => line.slice(6));

      if (dataLines.length === 0) return;

      const payload = JSON.parse(dataLines.join('\n'));
      if (payload.error) throw new Error(payload.error);

      if (payload.text) {
        streamedReply += payload.text;
        setCustomMessages((prev) => {
          const base = prev ?? updatedMessages;
          const copy = [...base];
          const lastIdx = copy.length - 1;
          copy[lastIdx] = {
            ...copy[lastIdx],
            content: streamedReply
          };
          return copy;
        });
      }
    };

    try {
      const token = await firebaseUser?.getIdToken();
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

      const response = await fetch(`${baseUrl}/ai/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ messages: updatedMessages })
      });

      if (!response.ok || !response.body) {
        let errMsg = 'Failed to connect to AI Mentor stream.';
        try {
          const errData = await response.json();
          if (errData?.message) errMsg = errData.message;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(errMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
        }
        if (done) {
          buffer += decoder.decode();
        }

        const events = buffer.split(/\r?\n\r?\n/);
        buffer = done ? '' : events.pop() || '';

        for (const event of events) {
          if (event.trim()) {
            processSseEvent(event);
          }
        }

        if (done) break;
      }

      if (streamedReply.trim()) {
        const completedThread = [...updatedMessages, { role: 'assistant', content: streamedReply }];
        await persistSession(completedThread, targetSessionId);
      }
    } catch (err) {
      setCustomMessages((prev) => {
        const base = prev ?? updatedMessages;
        const copy = [...base];
        copy[copy.length - 1] = {
          role: 'assistant',
          content: err.message || 'Sorry, I encountered an error. Please try again.'
        };
        return copy;
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-7.5rem)]">
        {/* Saved Conversations Rail */}
        <aside className="hidden lg:flex lg:col-span-3 glass-card rounded-3xl p-4 flex-col justify-between">
          <div className="space-y-3 overflow-y-auto">
            <button
              type="button"
              onClick={startNewChat}
              className="accent-10-btn w-full py-2.5 px-4 rounded-full text-xs inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> New Coaching Thread
            </button>

            <div className="space-y-1.5 pt-1">
              {sessions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => selectSession(s)}
                  className={`group cursor-pointer px-3 py-2.5 rounded-2xl text-xs flex items-center justify-between gap-2 transition ${
                    activeSessionId === s._id
                      ? 'bg-[#F4EDE0]/18 text-[#F4EDE0]'
                      : 'text-[#F4EDE0]/70 hover:bg-[#F4EDE0]/10'
                  }`}
                >
                  <span className="truncate flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#FF6B5B] shrink-0" />
                    {s.title}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(e, s._id)}
                    className="opacity-0 group-hover:opacity-100 text-[#F4EDE0]/60 hover:text-[#FF6B5B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#F4EDE0]/50 text-center pt-2">
            Auto-saved to MongoDB
          </p>
        </aside>

        {/* Active Chat Stream */}
        <div className="lg:col-span-9 flex flex-col gap-3 h-full min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={sending}
                  className="text-xs px-3.5 py-1.5 rounded-full glass-card text-[#F4EDE0]/90 hover:border-[#FF6B5B]/50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={startNewChat}
              className="lg:hidden text-xs px-3 py-1.5 rounded-full accent-10-btn"
            >
              + New
            </button>
          </div>

          <div className="flex-1 glass-card rounded-3xl p-4 sm:p-6 overflow-y-auto space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === 'user'
                      ? 'accent-10-btn text-white'
                      : 'bg-[#14213D]/75 border border-[#F4EDE0]/15 text-[#F4EDE0]'
                  }`}
                >
                  {msg.content || (
                    <span className="text-xs text-[#FF6B5B] flex items-center gap-1.5 animate-pulse">
                      <Sparkles className="w-3.5 h-3.5" /> Thinking...
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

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
              className="flex-1 px-4 py-3 rounded-full glass-card text-[#F4EDE0] placeholder-[#F4EDE0]/50 text-sm focus:outline-none focus:border-[#FF6B5B]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="accent-10-btn px-6 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}