import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  FileText, Sparkles, CheckCircle2, ChevronRight, Loader2,
  ArrowRight, Download, RefreshCw, BarChart2, ShieldCheck, AlertCircle 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { aiService } from '../../services/ai/aiService';
import { MatchScore } from '../../components/common/MatchScore';
import { MatchBreakdown } from '../../components/common/MatchBreakdown';
import { Resume, ResumeAnalysisResult } from '../../types';

export const ResumeAnalyzer: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [activeKeywordTab, setActiveKeywordTab] = useState<'matched' | 'missing' | 'recommended'>('matched');
  const [errorMsg, setErrorMsg] = useState('');

  const checklistSteps = [
    'Extracting skills profile...',
    'Analyzing experience durations...',
    'Comparing keyword densities...',
    'Checking qualifications & education...',
    'Running deterministic scoring algorithm...',
    'Polishing AI recommendations...'
  ];

  // Load user resumes
  useEffect(() => {
    const fetchResumes = async () => {
      try {
        if (user) {
          const { data, error } = await supabase
            .from('resumes')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;
          setResumes(data || []);
          
          // Auto select if passed via navigation state
          const passedResume = location.state?.selectedResume as Resume;
          if (passedResume) {
            setResumes(prev => {
              if (!prev.find(r => r.id === passedResume.id)) {
                return [passedResume, ...prev];
              }
              return prev;
            });
            setSelectedResumeId(passedResume.id);
          } else if (data && data.length > 0) {
            setSelectedResumeId(data[0].id);
          }
        } else {
          const local = localStorage.getItem('recruitai_resumes');
          if (local) {
            const list = JSON.parse(local) as Resume[];
            setResumes(list);
            if (list.length > 0) setSelectedResumeId(list[0].id);
          }
        }
      } catch (err) {
        console.warn('DB resumes read failed, checking local storage.');
      }
    };
    fetchResumes();
  }, [user, location]);

  const handleAnalyze = async () => {
    if (!selectedResumeId) {
      setErrorMsg('Please select a resume to analyze.');
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMsg('Please paste the job description.');
      return;
    }

    setErrorMsg('');
    setAnalyzing(true);
    setAnalysisStep(0);
    setResult(null);

    // 1. Simulating checklist ticks
    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev >= checklistSteps.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 600);

    try {
      const selectedResume = resumes.find(r => r.id === selectedResumeId);
      const resumeContent = selectedResume?.parsed_content?.text || 'React, TypeScript Frontend Developer CV details';

      // Call client AI service (Express backend or mock fallback)
      const data = await aiService.analyzeResume(resumeContent, jobDescription);
      
      clearInterval(stepInterval);
      setAnalysisStep(checklistSteps.length);
      setResult(data);

      // Persist score in Supabase if logged in
      if (user && !selectedResumeId.startsWith('mock-')) {
        await supabase
          .from('resumes')
          .update({ score: data.overallScore })
          .eq('id', selectedResumeId);
      }
    } catch (e: any) {
      console.error('Analysis failed:', e);
      setErrorMsg(e.message || 'Analysis processing failed. Try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RecruitAI_Report_${resumes.find(r => r.id === selectedResumeId)?.title || 'CV'}.json`;
    link.click();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          AI Resume Analyzer
        </h2>
        <p className="text-sm text-secondary">
          Analyze your resume against a target job description and see your match score and recommendations.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error/5 border border-error/20 rounded-xl text-xs text-error flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid: Form inputs vs. Analyzing states */}
      {!result && !analyzing && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Form Inputs (Span 2) */}
          <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Analysis Configuration
            </h3>
            
            {/* Resume Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Select Resume</label>
              {resumes.length === 0 ? (
                <div className="p-3 border border-dashed border-outline-variant rounded-xl text-center text-xs text-secondary">
                  No resumes found.{' '}
                  <Link to="/cv-matching" className="font-bold text-primary hover:underline">
                    Upload one here
                  </Link>
                </div>
              ) : (
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full h-11 border border-outline-variant bg-surface-low focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none text-xs rounded-xl px-3 transition-all"
                >
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.score}% base score)</option>
                  ))}
                </select>
              )}
            </div>

            {/* Job Description Textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Job Description</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job requirements, responsibilities, or complete description here..."
                rows={8}
                className="w-full p-4 border border-outline-variant bg-surface-low focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none text-xs rounded-xl transition-all resize-none"
              />
            </div>

            <button
              onClick={handleAnalyze}
              className="w-full h-12 bg-primary hover:bg-primary-container text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors text-sm"
            >
              <Sparkles size={16} />
              Start Analysis
            </button>
          </div>

          {/* Guidelines Sidebar */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary" />
              ATS Optimization Guide
            </h3>
            <div className="text-xs text-secondary leading-relaxed space-y-3.5">
              <p>
                RecruitAI scores are calculated deterministically combining multiple facets:
              </p>
              <div className="space-y-2 pl-1 font-medium">
                <p className="flex justify-between"><span>Skills Match</span> <span className="text-charcoal">30%</span></p>
                <p className="flex justify-between"><span>Experience Match</span> <span className="text-charcoal">25%</span></p>
                <p className="flex justify-between"><span>Education Match</span> <span className="text-charcoal">15%</span></p>
                <p className="flex justify-between"><span>Keywords density</span> <span className="text-charcoal">15%</span></p>
                <p className="flex justify-between"><span>Responsibilities Match</span> <span className="text-charcoal">15%</span></p>
              </div>
              <p className="bg-surface-low p-3 rounded-xl border border-outline-variant">
                Matching score above 70% is considered highly compatible for screening rounds.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* Analyzing step progress checklist */}
      {analyzing && (
        <div className="max-w-md mx-auto bg-surface border border-outline-variant rounded-2xl p-8 shadow-md space-y-6 text-center">
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <RefreshCw size={36} className="text-primary animate-spin" />
            <Sparkles size={16} className="text-amber-500 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-md text-charcoal mb-1">Analyzing Resume...</h3>
            <p className="text-xs text-secondary">Comparing CV content with job guidelines</p>
          </div>
          
          <div className="space-y-2.5 text-left border border-outline-variant/60 p-4 rounded-xl bg-surface-low/30">
            {checklistSteps.map((step, idx) => {
              const active = idx === analysisStep;
              const done = idx < analysisStep;
              return (
                <div key={idx} className="flex items-center gap-2.5 text-xs">
                  {done ? (
                    <CheckCircle2 size={16} className="text-tertiary flex-shrink-0" />
                  ) : active ? (
                    <Loader2 size={16} className="text-primary animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-outline-variant flex-shrink-0" />
                  )}
                  <span className={`${done ? 'text-charcoal font-semibold' : active ? 'text-primary font-bold' : 'text-outline'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Analysis Results Display */}
      {result && (
        <div className="space-y-6">
          {/* Dashboard match cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Match Circle Card */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
              <h3 className="font-bold text-sm tracking-tight text-charcoal">Overall Match Score</h3>
              <MatchScore score={result.overallScore} size="xl" showLabel={true} />
              
              {result.isMock && (
                <div className="text-[10px] px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-700 rounded-full font-medium mt-1">
                  Demo Sandbox Mode
                </div>
              )}
            </div>

            {/* Match Breakdown Card */}
            <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-outline-variant">
                <h3 className="font-bold text-sm tracking-tight text-charcoal">Category Breakdown</h3>
                <span className="text-[10px] text-secondary font-semibold">ATS Score: <strong className="text-primary">{result.atsScore}%</strong></span>
              </div>
              <MatchBreakdown 
                skills={result.skillsMatch}
                experience={result.experienceMatch}
                education={result.educationMatch}
                keywords={result.keywordMatch}
              />
            </div>
          </div>

          {/* Detailed Strengths & Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-tertiary tracking-tight pb-2 border-b border-outline-variant">
                Resume Strengths
              </h3>
              <ul className="space-y-2.5">
                {result.strengths.map((str, idx) => (
                  <li key={idx} className="p-3 bg-tertiary/5 border border-tertiary/10 rounded-xl text-xs leading-relaxed text-secondary flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="text-tertiary mt-0.5 flex-shrink-0" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Skills Gaps */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-error tracking-tight pb-2 border-b border-outline-variant">
                Missing/Improvable Skills
              </h3>
              <ul className="space-y-2.5">
                {result.missingSkills.map((sk, idx) => (
                  <li key={idx} className="p-3 bg-error/5 border border-error/10 rounded-xl text-xs leading-relaxed text-secondary flex items-start gap-2.5">
                    <AlertCircle size={16} className="text-error mt-0.5 flex-shrink-0" />
                    <span>{sk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Keyword Analysis Tabs */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Keyword Analysis
            </h3>
            
            <div className="flex border-b border-outline-variant">
              <button
                onClick={() => setActiveKeywordTab('matched')}
                className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
                  activeKeywordTab === 'matched' ? 'border-primary text-primary' : 'border-transparent text-secondary'
                }`}
              >
                Matched ({result.matchedKeywords.length})
              </button>
              <button
                onClick={() => setActiveKeywordTab('missing')}
                className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
                  activeKeywordTab === 'missing' ? 'border-primary text-primary' : 'border-transparent text-secondary'
                }`}
              >
                Missing ({result.missingKeywords.length})
              </button>
              <button
                onClick={() => setActiveKeywordTab('recommended')}
                className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
                  activeKeywordTab === 'recommended' ? 'border-primary text-primary' : 'border-transparent text-secondary'
                }`}
              >
                Recommended ({result.recommendedKeywords.length})
              </button>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              {activeKeywordTab === 'matched' && result.matchedKeywords.map((kw, idx) => (
                <span key={idx} className="px-3 py-1 bg-tertiary/10 border border-tertiary/20 text-tertiary text-xs rounded-full font-semibold">
                  {kw}
                </span>
              ))}
              {activeKeywordTab === 'missing' && result.missingKeywords.map((kw, idx) => (
                <span key={idx} className="px-3 py-1 bg-error/10 border border-error/20 text-error text-xs rounded-full font-semibold">
                  {kw}
                </span>
              ))}
              {activeKeywordTab === 'recommended' && result.recommendedKeywords.map((kw, idx) => (
                <span key={idx} className="px-3 py-1 bg-primary-fixed/30 border border-primary-fixed text-primary text-xs rounded-full font-semibold">
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Actionable Recommendations List */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              AI Actionable Recommendations
            </h3>
            <ul className="space-y-3">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="p-3 bg-surface-low border border-outline-variant/60 rounded-xl text-xs text-secondary flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-end">
            <button
              onClick={() => setResult(null)}
              className="px-4 py-2.5 border border-outline hover:bg-surface-low text-xs font-semibold rounded-xl text-secondary transition-all"
            >
              Analyze Another Job
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              <Download size={14} />
              Download Analysis Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
