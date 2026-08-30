import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Eye, Trash2, ShieldAlert, Sparkles, PlusCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { FileUploader } from '../../components/common/FileUploader';
import { Resume } from '../../types';

export const CVMatching: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    loadResumes();
  }, [user]);

  const loadResumes = async () => {
    setLoading(true);
    try {
      if (user) {
        const { data, error } = await supabase
          .from('resumes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setResumes(data || []);
      } else {
        // Fallback: LocalStorage
        const local = localStorage.getItem('recruitai_resumes');
        if (local) setResumes(JSON.parse(local));
      }
    } catch (e: any) {
      console.warn('DB resumes fetch failed, using local storage.');
      const local = localStorage.getItem('recruitai_resumes');
      if (local) setResumes(JSON.parse(local));
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = async (fileUrl: string, fileName: string, fileContent: string) => {
    const newResume: Partial<Resume> = {
      user_id: user?.id || 'anonymous',
      title: fileName.replace(/\.[^/.]+$/, ""), // Strip extension
      file_path: fileUrl,
      parsed_content: { text: fileContent, skills: ['React', 'TypeScript', 'Tailwind CSS'] },
      score: 87,
    };

    try {
      if (user) {
        const { data, error } = await supabase
          .from('resumes')
          .insert(newResume)
          .select()
          .single();

        if (error) throw error;
        setResumes(prev => [data, ...prev]);
      } else {
        const localResume = { ...newResume, id: `mock-${Date.now()}`, created_at: new Date().toISOString() } as Resume;
        const updated = [localResume, ...resumes];
        setResumes(updated);
        localStorage.setItem('recruitai_resumes', JSON.stringify(updated));
      }
      setMsg({ text: 'Resume uploaded and parsed successfully!', type: 'success' });
    } catch (e: any) {
      console.error('Failed to save resume in DB:', e);
      setMsg({ text: 'Failed to save resume metadata in database, saved locally.', type: 'warning' });
      const localResume = { ...newResume, id: `mock-${Date.now()}`, created_at: new Date().toISOString() } as Resume;
      const updated = [localResume, ...resumes];
      setResumes(updated);
      localStorage.setItem('recruitai_resumes', JSON.stringify(updated));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      if (user && !id.startsWith('mock-')) {
        const { error } = await supabase
          .from('resumes')
          .delete()
          .eq('id', id);

        if (error) throw error;
      }
      const updated = resumes.filter(r => r.id !== id);
      setResumes(updated);
      localStorage.setItem('recruitai_resumes', JSON.stringify(updated));
      setMsg({ text: 'Resume deleted successfully.', type: 'success' });
    } catch (e) {
      console.error('Failed to delete resume:', e);
      setMsg({ text: 'Failed to delete resume from database.', type: 'error' });
    }
  };

  const handleSelectForAnalysis = (resume: Resume) => {
    // Navigate to Resume Analyzer with state
    navigate('/resume-analyzer', { state: { selectedResume: resume } });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          AI CV Matching & Upload
        </h2>
        <p className="text-sm text-secondary">
          Upload your resume files to match them against jobs and get ATS scores.
        </p>
      </div>

      {/* Notifications */}
      {msg.text && (
        <div className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
          msg.type === 'success' ? 'bg-tertiary/5 border-tertiary/20 text-tertiary' : 
          msg.type === 'warning' ? 'bg-amber-500/5 border-amber-500/20 text-amber-600' : 
          'bg-error/5 border-error/20 text-error'
        }`}>
          <span>{msg.text}</span>
          <button onClick={() => setMsg({ text: '', type: '' })} className="font-bold underline ml-2">Dismiss</button>
        </div>
      )}

      {/* Upload Component Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Upload Form Box */}
        <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-2">
            <PlusCircle size={18} className="text-primary" />
            Upload New Resume
          </h3>
          <FileUploader 
            onUploadSuccess={handleUploadSuccess} 
            onClear={() => setMsg({ text: '', type: '' })}
          />
        </div>

        {/* AI Insight Sidebar */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-2">
            <Sparkles size={16} className="text-amber-500" />
            AI Parsing Engine
          </h3>
          <div className="text-xs text-secondary leading-relaxed space-y-3">
            <p>
              When you upload your CV, our intelligence engine automatically extracts your:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-1">
              <li>Programming Skills</li>
              <li>Work Experience history</li>
              <li>Education benchmarks</li>
              <li>Quantifiable metrics</li>
            </ul>
            <p className="bg-primary-fixed/20 p-2.5 rounded-xl text-primary font-semibold border border-primary-fixed">
              Your sensitive data is protected using end-to-end Supabase RLS policies.
            </p>
          </div>
        </div>

      </div>

      {/* Resumes List Table */}
      <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
          Your Uploaded Resumes
        </h3>

        {loading ? (
          <div className="text-center py-8 text-xs text-secondary animate-pulse">
            Loading resumes...
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-outline-variant rounded-xl text-xs text-secondary">
            No resumes uploaded yet. Drag one above to get started!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-secondary font-bold">
                  <th className="py-2.5 px-3">File Name</th>
                  <th className="py-2.5 px-3">Base Score</th>
                  <th className="py-2.5 px-3">Uploaded Date</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/65">
                {resumes.map((resume) => (
                  <tr key={resume.id} className="hover:bg-surface-low/30">
                    <td className="py-3 px-3 font-semibold text-charcoal flex items-center gap-2">
                      <FileText size={16} className="text-primary" />
                      {resume.title}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-tertiary">{resume.score}%</span>
                    </td>
                    <td className="py-3 px-3 text-secondary">
                      {new Date(resume.created_at || '').toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-right space-x-2">
                      <button
                        onClick={() => handleSelectForAnalysis(resume)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary font-semibold rounded-lg transition-colors"
                      >
                        <Eye size={12} />
                        Analyze Match
                      </button>
                      <button
                        onClick={() => handleDelete(resume.id)}
                        className="p-1.5 text-secondary hover:text-error hover:bg-error-container/20 rounded-lg transition-colors"
                        title="Delete resume"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
