import { useState } from 'react';
import { UploadCloud, FileText, Sparkles, CheckCircle2, AlertTriangle, Plus } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function ResumeAnalyzer() {
  const { dbUser } = useAuth();
  const [customTargetRole, setCustomTargetRole] = useState(null);
  const targetRole = customTargetRole ?? (dbUser?.targetRole || '');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [parsingPdf, setParsingPdf] = useState(false);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePdfUpload = async (file) => {
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a valid .pdf file (or paste your resume text below).');
      return;
    }

    setError('');
    setParsingPdf(true);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let extractedText = '';

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageStrings = content.items.map((item) => item.str);
        extractedText += pageStrings.join(' ') + '\n';
      }

      if (extractedText.trim().length < 40) {
        setError('Could not extract readable text from this PDF. Please paste your resume text manually.');
      } else {
        setResumeText(extractedText.trim());
      }
    } catch (err) {
      console.error('PDF parse error:', err);
      setError('Failed to read PDF file. You can still paste your resume text directly below.');
    } finally {
      setParsingPdf(false);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    if (resumeText.trim().length < 50) {
      setError('Please provide at least 50 characters of resume text for review.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/resume-review', {
        targetRole,
        resumeText
      });
      setReview(data.review);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout
      title="AI Resume & ATS Analyzer"
      subtitle="Upload a PDF resume or paste text to benchmark ATS compatibility and upgrade bullet points"
    >
      <div className="space-y-8">
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleAnalyze} className="surface-30 rounded-2xl p-6 space-y-5">
          {/* PDF Drag & Drop Zone */}
          <label className="block cursor-pointer rounded-xl border-2 border-dashed border-zinc-700 hover:border-violet-500/60 bg-zinc-950/60 p-6 text-center transition">
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handlePdfUpload(e.target.files?.[0])}
            />
            <UploadCloud className="w-8 h-8 text-violet-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-zinc-200">
              {parsingPdf
                ? 'Extracting text from PDF...'
                : fileName
                ? `Loaded: ${fileName}`
                : 'Click to upload your Resume PDF'}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Instant client-side PDF extraction • Or edit extracted text below
            </p>
          </label>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Target Job Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setCustomTargetRole(e.target.value)}
              placeholder="e.g. Full-Stack Software Engineer Intern"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-zinc-400">Resume Content</label>
              {resumeText && (
                <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                  <FileText className="w-3 h-3 text-violet-400" /> {resumeText.length} characters ready
                </span>
              )}
            </div>
            <textarea
              rows={7}
              required
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Upload a PDF above or paste your education, projects, experience, and skills..."
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-violet-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading || parsingPdf}
            className="accent-10-btn px-6 py-3 rounded-xl font-semibold text-sm text-white inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Scanning Resume with Gemini AI...' : 'Run ATS & Impact Scan'}
          </button>
        </form>

        {review && (
          <div className="space-y-6">
            {/* Score Banner */}
            <div className="surface-30 border-violet-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                  ATS Compatibility Verdict
                </span>
                <p className="text-zinc-200 text-sm leading-relaxed">{review.verdict}</p>
              </div>
              <div className="shrink-0 bg-zinc-950 border border-violet-500/30 rounded-2xl px-7 py-4 text-center">
                <div className="text-3xl font-extrabold text-violet-400">{review.atsScore}/100</div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500 mt-1">ATS Score</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="surface-30 rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Key Strengths
                </h3>
                <ul className="space-y-2 text-xs text-zinc-300 list-disc pl-4">
                  {review.strengths?.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="surface-30 rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Priority Improvements
                </h3>
                <ul className="space-y-2 text-xs text-zinc-300 list-disc pl-4">
                  {review.improvements?.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="surface-30 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-violet-400">Missing ATS Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {review.missingKeywords?.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-violet-500/15 text-violet-300 border border-violet-500/30"
                  >
                    <Plus className="w-3 h-3" /> {kw}
                  </span>
                ))}
              </div>
            </div>

            {review.bulletRewrites?.length > 0 && (
              <div className="surface-30 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-white">High-Impact Bullet Upgrades</h3>
                {review.bulletRewrites.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2 text-xs"
                  >
                    <p className="text-red-400/90">
                      <span className="font-semibold">Before:</span> {item.before}
                    </p>
                    <p className="text-emerald-400">
                      <span className="font-semibold">After:</span> {item.after}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}