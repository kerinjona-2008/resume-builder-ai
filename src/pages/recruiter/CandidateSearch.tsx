import React, { useState, useEffect } from 'react';
import { Search, MapPin, Award, Star, Mail, ShieldAlert } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { MatchScore } from '../../components/common/MatchScore';
import { Profile } from '../../types';

export const CandidateSearch: React.FC = () => {
  const [candidates, setCandidates] = useState<Profile[]>([]);
  const [filtered, setFiltered] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter
  const [searchVal, setSearchVal] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);

  const mockCandidates: Profile[] = [
    {
      id: 'cand-1',
      name: 'Alex Johnson',
      role: 'candidate',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux', 'Git', 'Vite'],
      experience_years: 3,
      resume_score: 91,
      created_at: ''
    },
    {
      id: 'cand-2',
      name: 'Priya Sharma',
      role: 'candidate',
      skills: ['Python', 'SQL', 'NLP', 'PyTorch', 'AWS', 'TensorFlow'],
      experience_years: 4,
      resume_score: 87,
      created_at: ''
    },
    {
      id: 'cand-3',
      name: 'Rohan Verma',
      role: 'candidate',
      skills: ['Node.js', 'React', 'PostgreSQL', 'Docker', 'AWS', 'TypeScript'],
      experience_years: 6,
      resume_score: 94,
      created_at: ''
    }
  ];

  useEffect(() => {
    loadCandidates();
  }, []);

  useEffect(() => {
    let result = candidates;

    if (searchVal) {
      result = result.filter(c => c.name.toLowerCase().includes(searchVal.toLowerCase()));
    }

    if (skillFilter) {
      result = result.filter(c => c.skills.some(s => s.toLowerCase().includes(skillFilter.toLowerCase())));
    }

    setFiltered(result);
  }, [searchVal, skillFilter, candidates]);

  const loadCandidates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'candidate');

      if (error) throw error;
      setCandidates(data && data.length > 0 ? (data as Profile[]) : mockCandidates);
    } catch (e) {
      console.warn('DB profiles fetch failed, using mock candidate list.');
      setCandidates(mockCandidates);
    } finally {
      setLoading(false);
    }
  };

  const toggleShortlist = (id: string) => {
    if (shortlistedIds.includes(id)) {
      setShortlistedIds(prev => prev.filter(item => item !== id));
    } else {
      setShortlistedIds(prev => [...prev, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          Candidate Search
        </h2>
        <p className="text-sm text-secondary">
          Find matching candidates based on skill alignments and AI resume compatibility.
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search candidate names..."
            className="w-full h-10 pl-10 pr-3.5 bg-surface-low border border-outline-variant rounded-xl text-xs outline-none focus:border-primary transition-all"
          />
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Filter by skills (e.g. AWS, React)..."
            className="w-full h-10 pl-10 pr-3.5 bg-surface-low border border-outline-variant rounded-xl text-xs outline-none focus:border-primary transition-all"
          />
        </div>
      </div>

      {/* Candidate Grid */}
      {loading ? (
        <div className="text-center py-12 text-xs text-secondary animate-pulse">Loading candidate list...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-outline-variant bg-surface rounded-2xl text-xs text-secondary">
          No candidates found matching the criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((cand) => {
            const isShortlisted = shortlistedIds.includes(cand.id);
            return (
              <div 
                key={cand.id}
                className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm hover:shadow transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top info card */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-primary-fixed text-primary font-extrabold flex items-center justify-center text-sm shadow-inner">
                        {cand.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-charcoal truncate">{cand.name}</h4>
                        <p className="text-[10px] text-secondary font-medium">Experience: {cand.experience_years} years</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-secondary font-medium">CV Match</span>
                      <MatchScore score={cand.resume_score} size="sm" />
                    </div>
                  </div>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1">
                    {cand.skills.map((s, idx) => (
                      <span key={idx} className="text-[9px] font-bold px-2 py-0.5 bg-surface-low text-secondary border border-outline-variant/65 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action footer */}
                <div className="pt-3 border-t border-outline-variant/60 flex justify-between items-center gap-4 text-xs font-semibold">
                  <button
                    onClick={() => toggleShortlist(cand.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 border rounded-lg transition-all ${
                      isShortlisted
                        ? 'bg-amber-50 border-amber-500/30 text-amber-500'
                        : 'border-outline text-secondary hover:text-primary hover:bg-surface-low'
                    }`}
                  >
                    <Star size={13} fill={isShortlisted ? 'currentColor' : 'transparent'} />
                    {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                  </button>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-primary text-white hover:bg-primary-container rounded-lg shadow-sm transition-colors"
                  >
                    <Mail size={13} />
                    Contact
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
