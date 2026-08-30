import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Briefcase, ClipboardCheck, ArrowUpRight, 
  Calendar, CheckCircle, Clock, PlusCircle 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { supabase } from '../../lib/supabaseClient';
import { SAMPLE_JOBS } from '../../data/sampleData';
import { Job } from '../../types';

export const RecruiterDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecruiterData = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select('*');

        if (error) throw error;
        setJobs(data && data.length > 0 ? data : SAMPLE_JOBS);
      } catch (err) {
        console.warn('DB recruiter job fetch failed, utilizing sample jobs.');
        setJobs(SAMPLE_JOBS);
      } finally {
        setLoading(false);
      }
    };
    fetchRecruiterData();
  }, []);

  const pipelineData = [
    { stage: 'Applied', candidates: 28 },
    { stage: 'Screening', candidates: 14 },
    { stage: 'Interview', candidates: 8 },
    { stage: 'Offer', candidates: 3 },
    { stage: 'Hired', candidates: 2 },
  ];

  const upcomingInterviews = [
    { candidate: 'Alex Johnson', role: 'AI/ML Engineer', time: 'Tomorrow, 10:00 AM', status: 'Confirmed' },
    { candidate: 'Priya Sharma', role: 'Frontend Developer', time: 'Sep 2, 2:30 PM', status: 'Pending' },
    { candidate: 'Rohan Verma', role: 'Full Stack Developer', time: 'Sep 4, 11:00 AM', status: 'Confirmed' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
            Recruiter Dashboard
          </h2>
          <p className="text-sm text-secondary">Monitor your active job postings and candidate pipelines.</p>
        </div>
        <Link
          to="/job-post"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-container shadow-sm transition-all w-fit"
        >
          <PlusCircle size={15} />
          Post New Job
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Active Job Posts</span>
          <span className="text-2xl font-bold text-charcoal">{jobs.length}</span>
        </div>
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Total Candidates</span>
          <span className="text-2xl font-bold text-charcoal">52</span>
        </div>
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Interviews Scheduled</span>
          <span className="text-2xl font-bold text-charcoal">8</span>
        </div>
        <div className="bg-surface p-4 rounded-2xl border border-outline-variant shadow-sm">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block mb-1">Hired (This Quarter)</span>
          <span className="text-2xl font-bold text-charcoal">4</span>
        </div>
      </div>

      {/* Grid: Charts + Upcomings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Pipeline chart (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Candidate Pipeline Stages
            </h3>
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="stage" stroke="#9ca3af" fontSize={10} />
                  <YAxis stroke="#9ca3af" fontSize={10} />
                  <Tooltip />
                  <Bar dataKey="candidates" fill="#004ac6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent job posts */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex justify-between items-center">
              <span>Your Active Job Postings</span>
              <Link to="/job-posts" className="text-xs font-semibold text-primary hover:underline">Manage posts</Link>
            </h3>
            
            <div className="space-y-3">
              {loading ? (
                <div className="text-center py-6 text-xs text-secondary animate-pulse">Loading jobs...</div>
              ) : (
                jobs.map((job) => (
                  <div key={job.id} className="p-4 rounded-xl border border-outline-variant flex justify-between items-center bg-surface-low/30 hover:bg-surface-low/50 transition-colors">
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-xs text-charcoal">{job.title}</h4>
                      <p className="text-[11px] text-secondary font-medium">{job.location} • {job.employment_type} • {job.salary}</p>
                    </div>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="p-1.5 text-secondary hover:text-primary hover:bg-surface rounded-lg transition-colors border border-outline-variant"
                    >
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Upcoming interviews */}
        <div className="space-y-6">
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
              <Calendar size={16} className="text-primary" />
              Upcoming Interviews
            </h3>

            <div className="space-y-3">
              {upcomingInterviews.map((int, idx) => (
                <div key={idx} className="p-3 bg-surface-low border border-outline-variant/60 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-charcoal">{int.candidate}</p>
                      <p className="text-[10px] text-secondary">{int.role}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                      int.status === 'Confirmed' 
                        ? 'bg-tertiary/10 border-tertiary/20 text-tertiary' 
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-600'
                    }`}>
                      {int.status}
                    </span>
                  </div>

                  <p className="text-[10px] text-secondary flex items-center gap-1">
                    <Clock size={11} />
                    {int.time}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
