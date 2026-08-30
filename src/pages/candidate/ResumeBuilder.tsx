import React, { useState } from 'react';
import { 
  FileText, Plus, Trash2, Sparkles, Download, 
  User, Briefcase, GraduationCap, Code2, FolderGit2, Loader2, AlertCircle 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';

export const ResumeBuilder: React.FC = () => {
  const { user } = useAuth();
  
  // CV Schema state
  const [personal, setPersonal] = useState({ name: 'Alex Johnson', title: 'React Developer', email: 'alex@example.com', phone: '+91 98765 43210', location: 'Chennai, India' });
  const [summary, setSummary] = useState('Frontend engineer with 2+ years of experience designing scalable interfaces. Specialized in React and TypeScript.');
  const [experiences, setExperiences] = useState([
    { id: 'exp-1', company: 'CloudCore', role: 'Frontend Developer', period: '2024 - Present', bullets: 'Built dashboard panels. Optimized loading performance.' }
  ]);
  const [educations, setEducations] = useState([
    { id: 'edu-1', institution: 'Chennai University', degree: 'B.Tech in Computer Science', period: '2020 - 2024' }
  ]);
  const [skills, setSkills] = useState(['React', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'Vite', 'Git']);
  const [projects, setProjects] = useState([
    { id: 'proj-1', name: 'RecruitAI Platform', description: 'Created AI career match helper using React and Supabase.' }
  ]);

  // Editor states
  const [activeTab, setActiveTab] = useState<'personal' | 'experience' | 'education' | 'skills' | 'projects'>('personal');
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState('');
  const [atsScore, setAtsScore] = useState(88);

  // AI helper functions
  const handleAIRewriteSummary = async () => {
    setLoadingAI('summary');
    try {
      // Simulate API call to Groq
      await new Promise(res => setTimeout(res, 1200));
      setSummary('Results-oriented Frontend Developer with 2+ years of professional experience building high-performance web applications. Expert in React, TypeScript, and responsive styling. Adept at collaborating in agile environments and optimizing load times.');
      setAtsScore(92);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAI(null);
    }
  };

  const handleAIEnhanceExperience = async (idx: number) => {
    setLoadingAI(`exp-${idx}`);
    try {
      await new Promise(res => setTimeout(res, 1200));
      const updated = [...experiences];
      updated[idx].bullets = 'Spearheaded frontend dashboard architectures, improving application loading metrics by 30%. Collaborated with designers to deliver accessible interfaces using Tailwind CSS and Git.';
      setExperiences(updated);
      setAtsScore(94);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAI(null);
    }
  };

  // Add list items
  const addExperience = () => {
    setExperiences([...experiences, { id: `exp-${Date.now()}`, company: '', role: '', period: '', bullets: '' }]);
  };
  const deleteExperience = (id: string) => {
    setExperiences(experiences.filter(e => e.id !== id));
  };

  const addEducation = () => {
    setEducations([...educations, { id: `edu-${Date.now()}`, institution: '', degree: '', period: '' }]);
  };
  const deleteEducation = (id: string) => {
    setEducations(educations.filter(e => e.id !== id));
  };

  const addProject = () => {
    setProjects([...projects, { id: `proj-${Date.now()}`, name: '', description: '' }]);
  };
  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
            Resume Builder
          </h2>
          <p className="text-sm text-secondary">
            Draft and structure an ATS-optimized professional resume.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-xl shadow-sm transition-all w-fit"
        >
          <Download size={14} />
          Download PDF (Print)
        </button>
      </div>

      {/* Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Left Side: Form Editor Panel */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
          {/* Form Tabs */}
          <div className="flex border-b border-outline-variant overflow-x-auto">
            <button
              onClick={() => setActiveTab('personal')}
              className={`pb-2 px-3.5 font-bold text-xs border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'personal' ? 'border-primary text-primary' : 'border-transparent text-secondary'
              }`}
            >
              <User size={14} /> Personal
            </button>
            <button
              onClick={() => setActiveTab('experience')}
              className={`pb-2 px-3.5 font-bold text-xs border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'experience' ? 'border-primary text-primary' : 'border-transparent text-secondary'
              }`}
            >
              <Briefcase size={14} /> Experience
            </button>
            <button
              onClick={() => setActiveTab('education')}
              className={`pb-2 px-3.5 font-bold text-xs border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'education' ? 'border-primary text-primary' : 'border-transparent text-secondary'
              }`}
            >
              <GraduationCap size={14} /> Education
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`pb-2 px-3.5 font-bold text-xs border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'skills' ? 'border-primary text-primary' : 'border-transparent text-secondary'
              }`}
            >
              <Code2 size={14} /> Skills
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`pb-2 px-3.5 font-bold text-xs border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeTab === 'projects' ? 'border-primary text-primary' : 'border-transparent text-secondary'
              }`}
            >
              <FolderGit2 size={14} /> Projects
            </button>
          </div>

          {/* Tab 1: Personal Info & Summary */}
          {activeTab === 'personal' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    value={personal.name}
                    onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                    className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Job Title</label>
                  <input
                    type="text"
                    value={personal.title}
                    onChange={(e) => setPersonal({ ...personal, title: e.target.value })}
                    className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Email</label>
                  <input
                    type="email"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                    className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Phone</label>
                  <input
                    type="text"
                    value={personal.phone}
                    onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                    className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                  />
                </div>
              </div>

              {/* Summary with AI Writer */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Professional Summary</label>
                  <button
                    onClick={handleAIRewriteSummary}
                    disabled={loadingAI === 'summary'}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-primary-fixed/20 border border-primary-fixed hover:bg-primary-fixed/35 text-xs text-primary font-semibold rounded-lg transition-colors"
                  >
                    {loadingAI === 'summary' ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Sparkles size={12} />
                    )}
                    AI Rewrite Summary
                  </button>
                </div>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={4}
                  className="w-full p-3 border border-outline-variant bg-surface-low focus:border-primary outline-none text-xs rounded-xl transition-all resize-none"
                />
              </div>
            </div>
          )}

          {/* Tab 2: Work History */}
          {activeTab === 'experience' && (
            <div className="space-y-5">
              {experiences.map((exp, idx) => (
                <div key={exp.id} className="p-4 rounded-xl border border-outline-variant bg-surface-low/30 space-y-3 relative">
                  <button
                    onClick={() => deleteExperience(exp.id)}
                    className="absolute top-2 right-2 p-1 text-secondary hover:text-error hover:bg-error-container/20 rounded"
                    title="Delete Entry"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Company</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].company = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Role</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].role = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Period</label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[idx].period = e.target.value;
                          setExperiences(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                        placeholder="e.g. 2024 - Present"
                      />
                    </div>
                  </div>

                  {/* Bullet points with AI improvement */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-bold text-secondary uppercase">Bullet points achievements</label>
                      <button
                        onClick={() => handleAIEnhanceExperience(idx)}
                        disabled={loadingAI === `exp-${idx}`}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary-fixed/20 border border-primary-fixed hover:bg-primary-fixed/35 text-[10px] text-primary font-semibold rounded-lg transition-colors"
                      >
                        {loadingAI === `exp-${idx}` ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : (
                          <Sparkles size={11} />
                        )}
                        Optimize Bullet
                      </button>
                    </div>
                    <textarea
                      value={exp.bullets}
                      onChange={(e) => {
                        const updated = [...experiences];
                        updated[idx].bullets = e.target.value;
                        setExperiences(updated);
                      }}
                      rows={3}
                      className="w-full p-2.5 border border-outline-variant bg-surface focus:border-primary outline-none text-xs rounded-xl resize-none"
                    />
                  </div>
                </div>
              ))}
              
              <button
                onClick={addExperience}
                className="w-full py-2.5 border border-dashed border-primary hover:bg-primary/5 text-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus size={15} />
                Add Experience Entry
              </button>
            </div>
          )}

          {/* Tab 3: Education */}
          {activeTab === 'education' && (
            <div className="space-y-5">
              {educations.map((edu, idx) => (
                <div key={edu.id} className="p-4 rounded-xl border border-outline-variant bg-surface-low/30 space-y-3 relative">
                  <button
                    onClick={() => deleteEducation(edu.id)}
                    className="absolute top-2 right-2 p-1 text-secondary hover:text-error hover:bg-error-container/20 rounded"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Institution</label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...educations];
                          updated[idx].institution = e.target.value;
                          setEducations(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Degree</label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = [...educations];
                          updated[idx].degree = e.target.value;
                          setEducations(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Period</label>
                      <input
                        type="text"
                        value={edu.period}
                        onChange={(e) => {
                          const updated = [...educations];
                          updated[idx].period = e.target.value;
                          setEducations(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={addEducation}
                className="w-full py-2.5 border border-dashed border-primary hover:bg-primary/5 text-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus size={15} />
                Add Education Entry
              </button>
            </div>
          )}

          {/* Tab 4: Skills */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Type skill tag (e.g. AWS, Next.js)..."
                  className="flex-1 h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white hover:bg-primary-container text-xs font-bold rounded-xl shadow-sm transition-colors"
                >
                  Add Tag
                </button>
              </form>

              <div className="flex flex-wrap gap-2 pt-2">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="pl-3 pr-1.5 py-1 bg-surface-low border border-outline-variant/65 text-secondary text-xs rounded-full font-semibold flex items-center gap-1 hover:border-error/45 hover:text-error transition-all cursor-pointer group"
                    onClick={() => setSkills(skills.filter(s => s !== skill))}
                    title="Click to delete tag"
                  >
                    {skill}
                    <Trash2 size={12} className="text-outline group-hover:text-error transition-colors" />
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: Projects */}
          {activeTab === 'projects' && (
            <div className="space-y-5">
              {projects.map((proj, idx) => (
                <div key={proj.id} className="p-4 rounded-xl border border-outline-variant bg-surface-low/30 space-y-3 relative">
                  <button
                    onClick={() => deleteProject(proj.id)}
                    className="absolute top-2 right-2 p-1 text-secondary hover:text-error hover:bg-error-container/20 rounded"
                  >
                    <Trash2 size={14} />
                  </button>

                  <div className="space-y-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Project Name</label>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) => {
                          const updated = [...projects];
                          updated[idx].name = e.target.value;
                          setProjects(updated);
                        }}
                        className="w-full h-9 border border-outline-variant bg-surface rounded-lg px-2 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-secondary uppercase">Description / Technologies</label>
                      <textarea
                        value={proj.description}
                        onChange={(e) => {
                          const updated = [...projects];
                          updated[idx].description = e.target.value;
                          setProjects(updated);
                        }}
                        rows={2}
                        className="w-full p-2 border border-outline-variant bg-surface focus:border-primary outline-none text-xs rounded-xl resize-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={addProject}
                className="w-full py-2.5 border border-dashed border-primary hover:bg-primary/5 text-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus size={15} />
                Add Project Entry
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Resume Live Preview (Print Layout) */}
        <div className="bg-white border border-outline-variant rounded-2xl p-8 shadow-sm print:shadow-none print:border-none space-y-6 text-xs text-charcoal min-h-[600px] overflow-y-auto max-h-[800px]" id="resume-preview">
          
          {/* Header */}
          <div className="text-center space-y-1.5 pb-4 border-b border-charcoal/20">
            <h1 className="text-xl font-bold text-charcoal leading-none">{personal.name || 'Your Name'}</h1>
            <p className="text-xs font-semibold text-primary">{personal.title || 'Job Title'}</p>
            <p className="text-[10px] text-secondary">
              {personal.email} • {personal.phone} • {personal.location}
            </p>
          </div>

          {/* Professional summary */}
          {summary && (
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-[11px] text-charcoal uppercase tracking-wider border-b border-charcoal/10 pb-0.5">Professional Summary</h3>
              <p className="leading-relaxed text-secondary text-[11px]">{summary}</p>
            </div>
          )}

          {/* Experience list */}
          {experiences.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-[11px] text-charcoal uppercase tracking-wider border-b border-charcoal/10 pb-0.5">Work Experience</h3>
              <div className="space-y-3">
                {experiences.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <div className="flex justify-between items-baseline font-bold text-[11px]">
                      <span>{exp.role || 'Role'} at {exp.company || 'Company'}</span>
                      <span className="text-[10px] font-normal text-secondary">{exp.period}</span>
                    </div>
                    <p className="text-secondary text-[11px] leading-relaxed whitespace-pre-line">{exp.bullets}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education list */}
          {educations.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-extrabold text-[11px] text-charcoal uppercase tracking-wider border-b border-charcoal/10 pb-0.5">Education</h3>
              <div className="space-y-2">
                {educations.map((edu) => (
                  <div key={edu.id} className="flex justify-between items-baseline text-[11px]">
                    <span className="font-bold">{edu.degree || 'Degree'} — <span className="font-medium text-secondary">{edu.institution}</span></span>
                    <span className="text-[10px] text-secondary">{edu.period}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-[11px] text-charcoal uppercase tracking-wider border-b border-charcoal/10 pb-0.5">Technical Skills</h3>
              <p className="text-secondary text-[11px] font-medium leading-relaxed">
                {skills.join(', ')}
              </p>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-[11px] text-charcoal uppercase tracking-wider border-b border-charcoal/10 pb-0.5">Projects</h3>
              <div className="space-y-2.5">
                {projects.map((proj) => (
                  <div key={proj.id} className="space-y-0.5">
                    <h4 className="font-bold text-[11px]">{proj.name || 'Project Name'}</h4>
                    <p className="text-secondary text-[11px] leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Custom Print CSS style injected for page print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #resume-preview, #resume-preview * {
            visibility: visible;
          }
          #resume-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>

    </div>
  );
};
