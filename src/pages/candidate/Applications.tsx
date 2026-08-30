import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardCopy, Sparkles, ChevronRight, 
  Trash2, RefreshCw, Briefcase, Calendar, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { MatchScore } from '../../components/common/MatchScore';
import { Application } from '../../types';

export const Applications: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const stages: Application['stage'][] = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

  const mockApps: Application[] = [
    {
      id: 'app-1',
      candidate_id: user?.id || 'candidate-1',
      job_id: 'job-1',
      stage: 'Interview',
      match_score: 94,
      next_action: 'Prepare for live React Coding & Architecture interview',
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      job: {
        id: 'job-1',
        recruiter_id: 'recruiter-1',
        title: 'AI/ML Engineer',
        company: 'TechNova',
        location: 'Bengaluru',
        salary: '₹12–18 LPA',
        experience_level: 'Mid-Senior',
        employment_type: 'hybrid',
        description: '',
        requirements: [],
        responsibilities: [],
        benefits: [],
        skills: [],
        created_at: ''
      }
    },
    {
      id: 'app-2',
      candidate_id: user?.id || 'candidate-1',
      job_id: 'job-2',
      stage: 'Screening',
      match_score: 89,
      next_action: 'Recruiter review of initial skills analysis assessments',
      created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      job: {
        id: 'job-2',
        recruiter_id: 'recruiter-1',
        title: 'Frontend Developer (React)',
        company: 'CloudCore',
        location: 'Chennai',
        salary: '₹8–14 LPA',
        experience_level: 'Mid Level',
        employment_type: 'on-site',
        description: '',
        requirements: [],
        responsibilities: [],
        benefits: [],
        skills: [],
        created_at: ''
      }
    },
    {
      id: 'app-3',
      candidate_id: user?.id || 'candidate-1',
      job_id: 'job-3',
      stage: 'Applied',
      match_score: 91,
      next_action: 'Waiting for initial profile screening results',
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString(),
      job: {
        id: 'job-3',
        recruiter_id: 'recruiter-2',
        title: 'Full Stack Developer',
        company: 'InnovateLabs',
        location: 'Remote',
        salary: '₹10–16 LPA',
        experience_level: 'Senior Level',
        employment_type: 'remote',
        description: '',
        requirements: [],
        responsibilities: [],
        benefits: [],
        skills: [],
        created_at: ''
      }
    }
  ];

  useEffect(() => {
    loadApplications();
  }, [user]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      if (user) {
        const { data, error } = await supabase
          .from('applications')
          .select('*, job:jobs(*)')
          .eq('candidate_id', user.id);

        if (error) throw error;
        setApplications(data && data.length > 0 ? (data as Application[]) : mockApps);
      } else {
        setApplications(mockApps);
      }
    } catch (e) {
      console.warn('DB applications read failed, using mock data.');
      setApplications(mockApps);
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (appId: string, newStage: Application['stage']) => {
    try {
      if (user && !appId.startsWith('app-')) {
        const { error } = await supabase
          .from('applications')
          .update({ stage: newStage, updated_at: new Date().toISOString() })
          .eq('id', appId);

        if (error) throw error;
      }

      setApplications(prev => 
        prev.map(app => 
          app.id === appId ? { ...app, stage: newStage, updated_at: new Date().toISOString() } : app
        )
      );
      setMsg('Application stage updated successfully.');
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      console.error('Failed to update stage:', e);
      setMsg('Error updating stage in database.');
    }
  };

  const handleDelete = async (appId: string) => {
    try {
      if (user && !appId.startsWith('app-')) {
        const { error } = await supabase
          .from('applications')
          .delete()
          .eq('id', appId);

        if (error) throw error;
      }
      setApplications(prev => prev.filter(app => app.id !== appId));
      setMsg('Application removed.');
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      console.error('Failed to delete application:', e);
    }
  };

  const getStageColor = (stage: Application['stage']) => {
    switch (stage) {
      case 'Applied': return 'border-t-primary';
      case 'Screening': return 'border-t-amber-500';
      case 'Interview': return 'border-t-blue-500';
      case 'Offer': return 'border-t-tertiary';
      case 'Rejected': return 'border-t-error';
      default: return 'border-t-outline-variant';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
            Application Tracker
          </h2>
          <p className="text-sm text-secondary">
            Manage and track the status of your submitted job applications.
          </p>
        </div>
        <button 
          onClick={loadApplications} 
          className="p-2 hover:bg-surface-low border border-outline-variant rounded-xl text-secondary transition-colors"
          title="Refresh Applications"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {msg && (
        <div className="p-3 bg-primary-fixed/20 border border-primary-fixed text-primary text-xs rounded-xl w-fit">
          {msg}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-xs text-secondary animate-pulse">Loading tracker board...</div>
      ) : (
        /* Kanban Board Container */
        <div className="flex flex-col lg:flex-row gap-4 overflow-x-auto pb-4 items-stretch min-h-[480px]">
          {stages.map((stage) => {
            const stageApps = applications.filter(app => app.stage === stage);
            return (
              <div 
                key={stage} 
                className={`flex-1 min-w-[250px] bg-surface-low/50 border border-outline-variant/60 rounded-2xl p-4 flex flex-col space-y-3 border-t-4 ${getStageColor(stage)}`}
              >
                {/* Column Title */}
                <div className="flex justify-between items-center pb-2 border-b border-outline-variant/40">
                  <span className="font-bold text-xs text-charcoal">{stage}</span>
                  <span className="bg-surface border border-outline-variant/60 px-2 py-0.5 rounded text-[10px] text-secondary font-bold">
                    {stageApps.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="flex-1 space-y-3 overflow-y-auto max-h-[500px] pr-1">
                  {stageApps.length === 0 ? (
                    <div className="text-center py-8 text-[11px] text-outline border border-dashed border-outline-variant/40 rounded-xl bg-surface/30">
                      Empty stage
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <div 
                        key={app.id} 
                        className="bg-surface border border-outline-variant hover:border-primary/20 rounded-xl p-4 shadow-sm space-y-3 relative group"
                      >
                        {/* Title and Company */}
                        <div className="space-y-0.5 pr-6">
                          <h4 className="font-bold text-xs text-charcoal leading-snug truncate">
                            {app.job?.title || 'Unknown Role'}
                          </h4>
                          <p className="text-[11px] text-secondary font-medium truncate">
                            {app.job?.company || 'Company'}
                          </p>
                        </div>

                        {/* Drag Trash Action */}
                        <button
                          onClick={() => handleDelete(app.id)}
                          className="absolute top-2 right-2 p-1 text-outline hover:text-error opacity-0 group-hover:opacity-100 transition-opacity rounded hover:bg-error-container/20"
                          title="Remove Application"
                        >
                          <Trash2 size={13} />
                        </button>

                        {/* Metadata: Date and Match Score */}
                        <div className="flex justify-between items-center text-[10px] text-secondary pt-1 border-t border-outline-variant/40">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-tertiary">{app.match_score}%</span>
                            <MatchScore score={app.match_score} size="sm" />
                          </div>
                        </div>

                        {/* AI Next Action suggestion */}
                        {app.next_action && (
                          <div className="p-2 bg-primary-fixed/20 border border-primary-fixed/40 rounded-lg text-[10px] text-secondary leading-snug">
                            <span className="font-bold text-primary block mb-0.5">Next Step:</span>
                            {app.next_action}
                          </div>
                        )}

                        {/* Move stage selector */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-outline uppercase tracking-wider">Move to Stage</label>
                          <select
                            value={stage}
                            onChange={(e) => handleStageChange(app.id, e.target.value as Application['stage'])}
                            className="w-full h-8 bg-surface-low border border-outline-variant rounded-lg text-[10px] px-1.5 focus:border-primary outline-none transition-all"
                          >
                            {stages.map(st => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>

                      </div>
                    ))
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
