import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Award, Briefcase, FileText, ArrowRight, Bookmark, 
  CheckCircle, ChevronRight, AlertTriangle, Lightbulb 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { MatchScore } from '../../components/common/MatchScore';
import { Job, Application } from '../../types';
import { SAMPLE_JOBS } from '../../data/sampleData';

export const CandidateDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // Statistics
  const resumeScore = profile?.resume_score || 87;
  const avgMatch = 82;
  const appCount = applications.length || 24;
  const interviewCount = applications.filter(a => a.stage === 'Interview').length || 6;

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        // Load jobs
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('*')
          .limit(3);

        if (jobsError) throw jobsError;
        setJobs(jobsData && jobsData.length > 0 ? jobsData : SAMPLE_JOBS.slice(0, 3));

        // Load applications
        if (user) {
          const { data: appData, error: appError } = await supabase
            .from('applications')
            .select('*, job:jobs(*)')
            .eq('candidate_id', user.id);

          if (appError) throw appError;
          setApplications(appData as Application[] || []);
        }
      } catch (err) {
        console.warn('DB read failed in dashboard, utilizing sample mock data.');
        setJobs(SAMPLE_JOBS.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  // Simulated match scores for sample jobs
  const mockMatches: Record<string, number> = {
    'job-1': 94,
    'job-2': 89,
    'job-3': 91,
    'job-4': 86
  };

  const funnelStages = [
    { label: 'Applied', count: applications.filter(a => a.stage === 'Applied').length || 12 },
    { label: 'Screening', count: applications.filter(a => a.stage === 'Screening').length || 6 },
    { label: 'Interview', count: applications.filter(a => a.stage === 'Interview').length || 4 },
    { label: 'Offer', count: applications.filter(a => a.stage === 'Offer').length || 2 }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
            Good morning, {profile?.name || 'Candidate'}
          </h2>
          <p className="text-sm text-secondary">Here's your career and job-matching overview.</p>
        </div>
        <Link 
          to="/resume-analyzer"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-container shadow-sm transition-colors w-fit"
        >
          Analyze New CV
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Resume Score */}
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">CV Score</span>
            <span className="text-2xl font-bold text-charcoal">{resumeScore}%</span>
          </div>
          <MatchScore score={resumeScore} size="sm" />
        </div>

        {/* Stat 2: Avg Match */}
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Avg Match</span>
            <span className="text-2xl font-bold text-charcoal">{avgMatch}%</span>
          </div>
          <MatchScore score={avgMatch} size="sm" />
        </div>

        {/* Stat 3: Applications */}
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Applications</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-charcoal">{appCount}</span>
            <span className="text-[10px] font-semibold text-tertiary bg-tertiary/10 px-1.5 py-0.5 rounded border border-tertiary/20">+3 active</span>
          </div>
        </div>

        {/* Stat 4: Interviews */}
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Interviews</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-charcoal">{interviewCount}</span>
            <span className="text-[10px] font-semibold text-primary bg-primary-fixed/30 px-1.5 py-0.5 rounded border border-primary-fixed">Scheduled</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Funnel + Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recent Matches & Funnel (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Recent Job Matches */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-outline-variant">
              <h3 className="font-bold text-sm tracking-tight text-charcoal">Recent Job Matches</h3>
              <Link to="/jobs" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                View all jobs
                <ChevronRight size={14} />
              </Link>
            </div>
            
            <div className="space-y-3">
              {jobs.map((job) => {
                const matchVal = mockMatches[job.id] || 85;
                return (
                  <div key={job.id} className="p-4 rounded-xl border border-outline-variant hover:border-primary/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-surface-low/30 hover:bg-surface-low/50">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-charcoal">{job.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-surface rounded-full text-secondary border border-outline-variant capitalize">
                          {job.employment_type}
                        </span>
                      </div>
                      <p className="text-xs text-secondary font-medium">
                        {job.company} • {job.location} • <span className="text-charcoal font-semibold">{job.salary}</span>
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4 self-end md:self-auto">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-secondary font-medium">Match</span>
                        <MatchScore score={matchVal} size="sm" />
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 border border-outline-variant hover:bg-surface rounded-lg text-secondary hover:text-primary transition-colors" title="Save Job">
                          <Bookmark size={14} />
                        </button>
                        <Link 
                          to={`/jobs/${job.id}`}
                          className="px-3.5 py-1.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-lg shadow-sm transition-all"
                        >
                          Apply
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Application Progress Funnel */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Application Funnel
            </h3>
            
            <div className="grid grid-cols-4 gap-2 relative">
              {funnelStages.map((stage, idx) => (
                <div key={idx} className="flex flex-col items-center p-3 rounded-xl border border-outline-variant/60 bg-surface-low/30 text-center relative z-10">
                  <span className="text-xs font-bold text-secondary uppercase tracking-wider block mb-1">{stage.label}</span>
                  <span className="text-lg font-bold text-charcoal">{stage.count}</span>
                  <span className="text-[9px] text-outline font-semibold">candidates</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Skill Gaps & AI Suggestions */}
        <div className="space-y-6">
          
          {/* Skill Gaps Card */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Detected Skill Gaps
            </h3>
            <p className="text-xs text-secondary">We found missing skills in your CV based on job matches:</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-error/20 bg-error/5 text-xs text-error font-medium">
                <span className="flex items-center gap-2">
                  <AlertTriangle size={14} />
                  Docker & Kubernetes
                </span>
                <span className="text-[10px] bg-error/10 px-2 py-0.5 rounded-full">Missing</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-amber-600 font-medium">
                <span className="flex items-center gap-2">
                  <AlertTriangle size={14} />
                  AWS S3 & Cloud Hosting
                </span>
                <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded-full">Needs work</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl border border-error/20 bg-error/5 text-xs text-error font-medium">
                <span className="flex items-center gap-2">
                  <AlertTriangle size={14} />
                  Testing Frameworks (Jest)
                </span>
                <span className="text-[10px] bg-error/10 px-2 py-0.5 rounded-full">Missing</span>
              </div>
            </div>

            <Link
              to="/learning"
              className="flex items-center justify-between w-full p-2.5 bg-primary-fixed/20 border border-primary-fixed/50 hover:bg-primary-fixed/35 text-xs text-primary font-semibold rounded-xl transition-all"
            >
              Suggest courses to fill gaps
              <ChevronRight size={14} />
            </Link>
          </div>

          {/* AI Career Recommendations */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
              <Lightbulb size={16} className="text-amber-500" />
              AI Recommendations
            </h3>
            
            <div className="space-y-3 text-xs leading-relaxed text-secondary">
              <div className="p-3 bg-surface-low border border-outline-variant/60 rounded-xl relative">
                <p className="font-bold text-charcoal mb-1">Optimize Job Titles</p>
                Mentioning "Frontend Engineer" instead of "React Developer" can increase your matching probability on TechNova by 12%.
              </div>

              <div className="p-3 bg-surface-low border border-outline-variant/60 rounded-xl relative">
                <p className="font-bold text-charcoal mb-1">Add Metrics</p>
                Add quantifiable achievements to your experiences (e.g. "Reduced API latency by 20%").
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
