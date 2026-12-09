import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Save } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

const SUGGESTED_SKILLS = [
  'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js',
  'SQL', 'MongoDB', 'HTML/CSS', 'Git', 'Machine Learning', 'Data Structures'
];

const SUGGESTED_INTERESTS = [
  'Full-Stack Web Development', 'AI & Machine Learning', 'Cloud & DevOps',
  'Data Science & Analytics', 'Cybersecurity', 'Mobile App Development',
  'UI/UX Engineering', 'Backend Systems'
];

function ProfileForm({ dbUser, refreshProfile, navigate }) {
  const [degree, setDegree] = useState(dbUser?.education?.degree || 'B.E. / B.Tech');
  const [branch, setBranch] = useState(dbUser?.education?.branch || '');
  const [yearOfStudy, setYearOfStudy] = useState(dbUser?.education?.yearOfStudy || '3rd Year');
  const [college, setCollege] = useState(dbUser?.education?.college || '');

  const [skills, setSkills] = useState(dbUser?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [skillLevel, setSkillLevel] = useState('Intermediate');

  const [interests, setInterests] = useState(dbUser?.interests || []);
  const [targetRole, setTargetRole] = useState(dbUser?.targetRole || '');
  const [careerGoal, setCareerGoal] = useState(dbUser?.careerGoal || '');
  const [experienceLevel, setExperienceLevel] = useState(
    dbUser?.experienceLevel || 'Student / Fresher'
  );
  const [weeklyHoursAvailable, setWeeklyHoursAvailable] = useState(
    dbUser?.weeklyHoursAvailable || 10
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const addSkill = (skillName, level = skillLevel) => {
    const clean = skillName.trim();
    if (!clean) return;
    if (skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    setSkills([...skills, { name: clean, level }]);
    setSkillInput('');
  };

  const removeSkill = (name) => {
    setSkills(skills.filter((s) => s.name !== name));
  };

  const toggleInterest = (item) => {
    if (interests.includes(item)) {
      setInterests(interests.filter((i) => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (skills.length === 0) {
      setError('Please add at least one skill so AI can analyze your profile.');
      return;
    }
    if (interests.length === 0) {
      setError('Please select at least one area of interest.');
      return;
    }

    setSaving(true);
    try {
      await api.put('/profile/me', {
        education: { degree, branch, yearOfStudy, college },
        skills,
        interests,
        targetRole,
        careerGoal,
        experienceLevel,
        weeklyHoursAvailable
      });
      await refreshProfile();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="surface-30 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-400">
              1. Academic Background
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Degree</label>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                >
                  <option>B.E. / B.Tech</option>
                  <option>BCA / B.Sc CS</option>
                  <option>MCA / M.Tech</option>
                  <option>Diploma</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Branch / Major</label>
                <input
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. Computer Science & Engineering"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Current Year</label>
                <select
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>Graduated</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">College / University</label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. Acharya Institute of Technology"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="surface-30 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-400">
              2. Technical &amp; Core Skills
            </h2>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(skillInput);
                  }
                }}
                placeholder="Type a skill (e.g. React, Python, SQL)"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
              />
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <button
                type="button"
                onClick={() => addSkill(skillInput)}
                className="accent-10-btn px-5 py-2.5 rounded-xl font-medium text-sm text-white inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            <div>
              <p className="text-xs text-zinc-500 mb-2">Quick add popular skills:</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_SKILLS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addSkill(s, 'Intermediate')}
                    className="px-2.5 py-1 rounded-lg text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            {skills.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s.name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-violet-500/15 text-violet-300 border border-violet-500/30"
                  >
                    {s.name} <span className="text-violet-400/70">({s.level})</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(s.name)}
                      className="hover:text-white ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="surface-30 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-400">
              3. Interests &amp; Career Goals
            </h2>

            <div>
              <label className="block text-xs text-zinc-400 mb-2">Select Career Domains</label>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_INTERESTS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                        active
                          ? 'accent-10-btn border-violet-500 text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Target Role (Optional)</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full-Stack Developer, AI Engineer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                >
                  <option>Student / Fresher</option>
                  <option>Internship Experience</option>
                  <option>0-2 Years Experience</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Weekly Study Commitment (Hours/Week)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={weeklyHoursAvailable}
                  onChange={(e) => setWeeklyHoursAvailable(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Short Career Goal Summary</label>
              <textarea
                rows={3}
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                placeholder="e.g. Land a software engineering internship in 6 months and build production AI web apps."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="accent-10-btn w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Career Profile...' : 'Save Profile & Return to Command Center'}
          </button>
        </form>
      </div>
  );
}

export default function ProfileBuilder() {
  const { dbUser, refreshProfile } = useAuth();
  const navigate = useNavigate();

  return (
    <AppLayout
      title="Student Career Profile"
      subtitle="Calibrate your academic background, technical stack, and weekly learning bandwidth"
    >
      <ProfileForm
        key={dbUser?._id || 'loading'}
        dbUser={dbUser}
        refreshProfile={refreshProfile}
        navigate={navigate}
      />
    </AppLayout>
  );
}