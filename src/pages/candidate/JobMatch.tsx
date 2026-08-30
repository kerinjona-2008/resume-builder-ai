import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, BrainCircuit, CheckCircle2, AlertTriangle, HelpCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { aiService } from '../../services/ai/aiService';
import { MatchScore } from '../../components/common/MatchScore';
import { MatchBreakdown } from '../../components/common/MatchBreakdown';
import { Resume, Job, JobMatchResult } from '../../types';
import { SAMPLE_JOBS } from '../../data/sampleData';

export const JobMatch: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const loadSelectData = async () => {
      try {
        // Load resumes
        if (user) {
          const { data: resData } = await supabase.from('resumes').select('*');
          setResumes(resData || []);
          if (resData && resData.length > 0) setSelectedResumeId(resData[0].id);
        } else {
          const local = localStorage.getItem('recruitai_resumes');
          if (local) {
            const list = JSON.parse(local) as Resume[];
            setResumes(list);
            if (list.length > 0) setSelectedResumeId(list[0].id);
          }
        }

        // Load jobs
        const { data: jobsData } = await supabase.from('jobs').select('*');
        setJobs(jobsData && jobsData.length > 0 ? jobsData : SAMPLE_JOBS);
        if (jobsData && jobsData.length > 0) {
          setSelectedJobId(jobsData[0].id);
        } else {
          setSelectedJobId(SAMPLE_JOBS[0].id);
        }

      } catch (err) {
        console.warn('Failed to load select options, using offline defaults.');
        setJobs(SAMPLE_JOBS);
        setSelectedJobId(SAMPLE_JOBS[0].id);
      }
    };

    loadSelectData();
  }, [user]);

  const handleMatch = async () => {
    if (!selectedResumeId || !selectedJobId) {
      setErrorMsg('Please select both a resume and a job post.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      const selectedResume = resumes.find(r => r.id === selectedResumeId);
      const selectedJob = jobs.find(j => j.id === selectedJobId);

      const resumeText = selectedResume?.parsed_content?.text || 'React Developer Skills';
      
      const data = await aiService.matchResumeToJob(resumeText, selectedJob);
      setResult(data);
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to compare matching scores.');
    } finally {
      setLoading(false);
    }
  };

  const calculateOverall = (match: JobMatchResult) => {
    return Math.round(
      match.skillsMatch * 0.30 +
      match.experienceMatch * 0.25 +
      match.educationMatch * 0.15 +
      match.keywordsMatch * 0.15 +
      match.responsibilitiesMatch * 0.15
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          AI Job Match Analyzer
        </h2>
        <p className="text-sm text-secondary">
          Select one of your resumes and compare it to a job posting to see alignment details.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error/5 border border-error/20 rounded-xl text-xs text-error">
          {errorMsg}
        </div>
      )}

      {/* Select selectors */}
      <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
        <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
          Select Matching Components
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Resume Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Resume Version</label>
            {resumes.length === 0 ? (
              <div className="p-2 border border-dashed border-outline-variant rounded-xl text-xs text-center text-secondary">
                No resumes found. <Link to="/cv-matching" className="font-bold text-primary">Upload CV</Link>
              </div>
            ) : (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-2 outline-none text-xs"
              >
                {resumes.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            )}
          </div>

          {/* Job Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Target Job Opportunity</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-2 outline-none text-xs"
            >
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} at {j.company}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleMatch}
          disabled={loading || resumes.length === 0}
          className="w-full h-12 bg-primary disabled:bg-surface-container text-white disabled:text-outline font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors text-sm"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Running comparison matching...
            </>
          ) : (
            <>
              <BrainCircuit size={16} />
              Analyze Match Rating
            </>
          )}
        </button>
      </div>

      {/* Match Results Display */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Overall Score */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
              <h3 className="font-bold text-sm tracking-tight text-charcoal">Overall Job Match</h3>
              <MatchScore score={calculateOverall(result)} size="xl" showLabel={true} />
            </div>

            {/* Breakdown Category */}
            <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
                Matching Breakdown
              </h3>
              <MatchBreakdown
                skills={result.skillsMatch}
                experience={result.experienceMatch}
                education={result.educationMatch}
                keywords={result.keywordsMatch}
                responsibilities={result.responsibilitiesMatch || 80}
              />
            </div>
          </div>

          {/* Matches / Gaps lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* What Matches */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-tertiary tracking-tight pb-2 border-b border-outline-variant">
                What Matches
              </h3>
              <ul className="space-y-2.5">
                {result.whatMatches.map((item, idx) => (
                  <li key={idx} className="p-3 bg-tertiary/5 border border-tertiary/10 rounded-xl text-xs leading-relaxed text-secondary flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="text-tertiary mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What is Missing */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-error tracking-tight pb-2 border-b border-outline-variant">
                What Is Missing
              </h3>
              <ul className="space-y-2.5">
                {result.whatIsMissing.map((item, idx) => (
                  <li key={idx} className="p-3 bg-error/5 border border-error/10 rounded-xl text-xs leading-relaxed text-secondary flex items-start gap-2.5">
                    <AlertTriangle size={16} className="text-error mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Improvement plan */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              How To Improve
            </h3>
            <ul className="space-y-3">
              {result.howToImprove.map((item, idx) => (
                <li key={idx} className="p-3 bg-surface-low border border-outline-variant/60 rounded-xl text-xs text-secondary flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Optimize Redirect button */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => navigate('/resume-builder')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              Optimize My Resume
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
