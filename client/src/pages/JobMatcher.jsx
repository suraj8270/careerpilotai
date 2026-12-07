import { useState } from 'react';
import { Briefcase, Sparkles, Copy, Check, CheckCircle2, AlertCircle } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import api from '../services/api';

export default function JobMatcher() {
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleMatch = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/job-match', {
        jobTitle,
        companyName,
        jobDescription
      });
      setReport(data.matchReport);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze job description.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCoverLetter = () => {
    if (!report?.tailoredCoverLetter) return;
    navigator.clipboard.writeText(report.tailoredCoverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium text-[#F4EDE0]">
            Job Description Matcher &amp; Cover Letter Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#F4EDE0]/70">
            Paste any real internship or job posting to benchmark fit, get resume tweaks, and generate a tailored cover letter
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-[#FF6B5B]/15 border border-[#FF6B5B]/40 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleMatch} className="glass-card rounded-3xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#F4EDE0]/75 mb-1.5">Job Title</label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Software Engineer Intern (Full-Stack)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#F4EDE0]/75 mb-1.5">Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Razorpay, Swiggy, Atlassian"
                className="w-full px-4 py-2.5 rounded-xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#F4EDE0]/75 mb-1.5">Paste Job Description</label>
            <textarea
              rows={6}
              required
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the responsibilities, requirements, and tech stack from LinkedIn, Internshala, or company careers page..."
              className="w-full px-4 py-3 rounded-xl bg-[#14213D]/70 border border-[#F4EDE0]/20 text-[#F4EDE0] text-sm focus:outline-none focus:border-[#FF6B5B]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="accent-10-btn px-6 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Tailoring Application Package...' : 'Generate Match & Cover Letter ↗'}
          </button>
        </form>

        {report && (
          <div className="space-y-6">
            <div className="glass-card rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B5B]">
                  Role Fit Verdict
                </span>
                <p className="text-sm text-[#F4EDE0]/90 leading-relaxed">{report.fitVerdict}</p>
              </div>
              <div className="shrink-0 cream-surface rounded-2xl px-6 py-4 text-center">
                <div className="text-3xl font-bold text-[#14213D]">{report.matchPercentage}%</div>
                <div className="text-[11px] uppercase tracking-wider text-[#14213D]/70">Job Fit</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="glass-card rounded-3xl p-6 space-y-2.5">
                <h3 className="text-sm font-semibold text-[#F4EDE0] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Matching Qualifications
                </h3>
                <ul className="space-y-1.5 text-xs text-[#F4EDE0]/80 list-disc pl-4">
                  {report.matchingQualifications?.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="glass-card rounded-3xl p-6 space-y-2.5">
                <h3 className="text-sm font-semibold text-[#FF6B5B] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Resume Tweaks Before Applying
                </h3>
                <ul className="space-y-1.5 text-xs text-[#F4EDE0]/80 list-disc pl-4">
                  {report.resumeTweaks?.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#F4EDE0] flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#FF6B5B]" /> Tailored Cover Letter
                </h3>
                <button
                  type="button"
                  onClick={handleCopyCoverLetter}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F4EDE0] text-[#14213D] inline-flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Letter'}
                </button>
              </div>
              <div className="p-4 rounded-2xl bg-[#14213D]/70 border border-[#F4EDE0]/15 text-xs sm:text-sm text-[#F4EDE0]/90 whitespace-pre-wrap leading-relaxed">
                {report.tailoredCoverLetter}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}