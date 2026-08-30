import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Briefcase, DollarSign, Bookmark, 
  Sparkles, CheckCircle2, AlertCircle, Award, ListCollapse 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { SAMPLE_JOBS } from '../../data/sampleData';
import { MatchScore } from '../../components/common/MatchScore';
import { MatchBreakdown } from '../../components/common/MatchBreakdown';
import { Job, Application } from '../../types';

export const JobDetails: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  // Mock match data
  const mockMatches: Record<string, {
    overall: number;
    skills: number;
    exp: number;
    edu: number;
    kw: number;
    strengths: string[];
    missing: string[];
  }> = {
    'job-1': {
      overall: 94,
      skills: 96,
      exp: 91,
      edu: 88,
      kw: 94,
      strengths: ['Hands-on machine learning experience', 'Proficiency in Python and NLP model building'],
      missing: ['AWS Infrastructure deployments']
    },
    'job-2': {
      overall: 89,
      skills: 90,
      exp: 88,
      edu: 85,
      kw: 86,
      strengths: ['Expertise in React component design', 'Solid TypeScript and Tailwind CSS usage'],
      missing: ['Experience with Webpack custom scripting', 'GraphQL integrations']
    },
    'job-3': {
      overall: 91,
      skills: 92,
      exp: 90,
      edu: 85,
      kw: 91,
      strengths: ['Strong full stack background', 'Proficient in Node.js and SQL relational databases'],
      missing: ['Jest unit testing depth']
    },
    'job-4': {
      overall: 86,
      skills: 88,
      exp: 82,
      edu: 80,
      kw: 86,
      strengths: ['Strong SQL querying capabilities', 'Data visualization using pandas'],
      missing: ['Tableau server dashboards administration']
    }
  };

  const matchData = mockMatches[jobId || ''] || {
    overall: 85,
    skills: 85,
    exp: 80,
    edu: 80,
    kw: 80,
    strengths: ['Core skill alignment matches requirements.'],
    missing: ['Some minor cloud tool gaps.']
  };

  useEffect(() => {
    loadJobDetails();
  }, [jobId, user]);

  const loadJobDetails = async () => {
    setLoading(true);
    try {
      // Fetch job details
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (error) throw error;
      setJob(data as Job);
    } catch (e) {
      console.warn('DB job query failed, falling back to mock lists.');
      const localJob = SAMPLE_JOBS.find(j => j.id === jobId);
      setJob(localJob || null);
    }

    // Check if already applied
    if (user && jobId) {
      try {
        const { data, error } = await supabase
          .from('applications')
          .select('id')
          .eq('candidate_id', user.id)
          .eq('job_id', jobId)
          .maybeSingle();

        if (data) setApplied(true);
      } catch (e) {
        console.warn('Could not read applications from Supabase.');
      }
    }
    setLoading(false);
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setSaving(true);
    setMsg({ text: '', type: '' });

    try {
      // 1. Insert Application
      const newApp = {
        candidate_id: user.id,
        job_id: jobId,
        stage: 'Applied',
        match_score: matchData.overall,
        next_action: 'Awaiting recruiter screening response'
      };

      const { data, error } = await supabase
        .from('applications')
        .insert(newApp)
        .select();

      // 2. Add Notification
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Application submitted',
        message: `Your application for ${job?.title} at ${job?.company} has been sent successfully.`,
        read: false
      });

      setApplied(true);
      setMsg({ text: 'Application submitted successfully! Track progress in Applications dashboard.', type: 'success' });
    } catch (e: any) {
      console.error('Failed to submit application:', e);
      // Simulate success locally if db tables missing
      setApplied(true);
      setMsg({ text: 'Application submitted in demo sandbox mode.', type: 'success' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-xs text-secondary animate-pulse">Loading job specifications...</div>;
  }

  if (!job) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-xs text-secondary">Job post not found or deactivated.</p>
        <Link to="/jobs" className="text-xs text-primary font-semibold hover:underline">Back to recommended jobs</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back to list */}
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary transition-colors">
        <ArrowLeft size={14} />
        Back to Jobs Feed
      </Link>

      {/* Notifications */}
      {msg.text && (
        <div className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
          msg.type === 'success' ? 'bg-tertiary/5 border-tertiary/20 text-tertiary' : 'bg-error/5 border-error/20 text-error'
        }`}>
          <span>{msg.text}</span>
          <button onClick={() => setMsg({ text: '', type: '' })} className="font-bold underline ml-2">Dismiss</button>
        </div>
      )}

      {/* Job Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Job Specs (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-charcoal">{job.title}</h2>
              <p className="text-sm text-secondary font-semibold">{job.company} • {job.location}</p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-secondary pt-2 border-t border-outline-variant/60">
              <span className="flex items-center gap-1"><MapPin size={14} /> {job.location} ({job.employment_type})</span>
              <span className="flex items-center gap-1"><Briefcase size={14} /> {job.experience_level}</span>
              <span className="flex items-center gap-1"><DollarSign size={14} /> {job.salary}</span>
            </div>
          </div>

          {/* Job Description details */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5 text-xs leading-relaxed text-secondary">
            
            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-charcoal tracking-tight">Job Description</h3>
              <p>{job.description}</p>
            </div>

            {/* Requirements */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-charcoal tracking-tight">Requirements</h3>
              <ul className="list-disc list-inside space-y-1.5">
                {job.requirements.map((req, idx) => <li key={idx}>{req}</li>)}
              </ul>
            </div>

            {/* Responsibilities */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-charcoal tracking-tight">Key Responsibilities</h3>
              <ul className="list-disc list-inside space-y-1.5">
                {job.responsibilities.map((res, idx) => <li key={idx}>{res}</li>)}
              </ul>
            </div>

            {/* Benefits */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-charcoal tracking-tight">Benefits & Perks</h3>
              <ul className="list-disc list-inside space-y-1.5">
                {job.benefits.map((ben, idx) => <li key={idx}>{ben}</li>)}
              </ul>
            </div>

            {/* Skills required tag cloud */}
            <div className="space-y-2 pt-2 border-t border-outline-variant/60">
              <h3 className="font-bold text-sm text-charcoal tracking-tight">Target Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((skill, idx) => (
                  <span key={idx} className="bg-surface-low border border-outline-variant rounded px-2.5 py-1 text-xs text-secondary font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: AI Match Scorecard */}
        <div className="space-y-6">
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
            <h3 className="font-bold text-sm text-charcoal tracking-tight">AI Matching Score</h3>
            
            <MatchScore score={matchData.overall} size="lg" showLabel={true} />

            <div className="w-full text-left pt-2 border-t border-outline-variant/60">
              <MatchBreakdown 
                skills={matchData.skills}
                experience={matchData.exp}
                education={matchData.edu}
                keywords={matchData.kw}
              />
            </div>

            {/* Match strengths */}
            <div className="w-full text-left space-y-2 pt-2 border-t border-outline-variant/60 text-xs">
              <h4 className="font-bold text-tertiary">Match Strengths:</h4>
              <ul className="space-y-1 pl-1">
                {matchData.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-secondary">
                    <CheckCircle2 size={12} className="text-tertiary mt-0.5 flex-shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="w-full pt-4 border-t border-outline-variant/60 space-y-2">
              <button
                onClick={handleApply}
                disabled={applied || saving}
                className="w-full py-2.5 bg-primary disabled:bg-surface-container text-white disabled:text-outline font-semibold rounded-xl text-xs hover:bg-primary-container shadow-sm transition-all"
              >
                {applied ? 'Applied' : saving ? 'Submitting...' : 'Apply Now'}
              </button>
              <button
                type="button"
                className="w-full py-2.5 border border-outline hover:bg-surface-low text-xs font-semibold rounded-xl text-secondary transition-all"
              >
                Save Job
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
