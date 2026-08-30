import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, DollarSign, Sparkles, Filter, Bookmark } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { SAMPLE_JOBS } from '../../data/sampleData';
import { MatchScore } from '../../components/common/MatchScore';
import { Job } from '../../types';

export const JobSearch: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTitle, setSearchTitle] = useState('');
  const [searchLoc, setSearchLoc] = useState('');
  const [workType, setWorkType] = useState('All');
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    let result = jobs;

    if (searchTitle) {
      result = result.filter(j => 
        j.title.toLowerCase().includes(searchTitle.toLowerCase()) ||
        j.company.toLowerCase().includes(searchTitle.toLowerCase()) ||
        j.skills.some(s => s.toLowerCase().includes(searchTitle.toLowerCase()))
      );
    }

    if (searchLoc) {
      result = result.filter(j => j.location.toLowerCase().includes(searchLoc.toLowerCase()));
    }

    if (workType !== 'All') {
      result = result.filter(j => j.employment_type === workType.toLowerCase());
    }

    setFilteredJobs(result);
  }, [searchTitle, searchLoc, workType, jobs]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*');

      if (error) throw error;
      setJobs(data && data.length > 0 ? data : SAMPLE_JOBS);
    } catch (e) {
      console.warn('DB jobs fetch failed, falling back to mock jobs.');
      setJobs(SAMPLE_JOBS);
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveJob = (id: string) => {
    if (savedJobIds.includes(id)) {
      setSavedJobIds(prev => prev.filter(j => j !== id));
    } else {
      setSavedJobIds(prev => [...prev, id]);
    }
  };

  // Mock match scores mapping
  const mockMatches: Record<string, { overall: number; skills: number; exp: number; edu: number; kw: number }> = {
    'job-1': { overall: 94, skills: 96, exp: 91, edu: 88, kw: 94 },
    'job-2': { overall: 89, skills: 90, exp: 88, edu: 85, kw: 86 },
    'job-3': { overall: 91, skills: 92, exp: 90, edu: 85, kw: 91 },
    'job-4': { overall: 86, skills: 88, exp: 82, edu: 80, kw: 86 }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          Recommended Jobs
        </h2>
        <p className="text-sm text-secondary">
          Find matching careers tailored around your CV.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center">
        {/* Title / Keyword */}
        <div className="relative w-full md:flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            placeholder="Search titles, companies, or skills..."
            className="w-full h-10 pl-10 pr-3.5 bg-surface-low border border-outline-variant rounded-xl text-xs outline-none focus:border-primary transition-all"
          />
        </div>

        {/* Location */}
        <div className="relative w-full md:w-60">
          <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input
            type="text"
            value={searchLoc}
            onChange={(e) => setSearchLoc(e.target.value)}
            placeholder="City, region, or Remote"
            className="w-full h-10 pl-10 pr-3.5 bg-surface-low border border-outline-variant rounded-xl text-xs outline-none focus:border-primary transition-all"
          />
        </div>

        {/* Employment Type */}
        <div className="w-full md:w-44 flex gap-1.5 items-center">
          <Filter size={16} className="text-secondary hidden sm:inline" />
          <select
            value={workType}
            onChange={(e) => setWorkType(e.target.value)}
            className="w-full h-10 bg-surface-low border border-outline-variant rounded-xl text-xs outline-none px-2 focus:border-primary transition-all"
          >
            <option value="All">All Types</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>
      </div>

      {/* Job Card Listings */}
      {loading ? (
        <div className="text-center py-12 text-xs text-secondary animate-pulse">
          Loading jobs feed...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-outline-variant bg-surface rounded-2xl text-xs text-secondary">
          No matching jobs found. Try adjusting your search keywords.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map((job) => {
            const matchInfo = mockMatches[job.id] || { overall: 85, skills: 85, exp: 80, edu: 80, kw: 80 };
            const isSaved = savedJobIds.includes(job.id);

            return (
              <div 
                key={job.id} 
                className="bg-surface border border-outline-variant hover:border-primary/40 rounded-2xl p-6 shadow-sm hover:shadow transition-all flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between"
              >
                
                {/* Job Core Details */}
                <div className="flex-1 space-y-3 min-w-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link to={`/jobs/${job.id}`} className="font-extrabold text-base text-charcoal hover:text-primary hover:underline truncate">
                        {job.title}
                      </Link>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-primary-fixed/20 text-primary rounded-full border border-primary-fixed uppercase tracking-wider">
                        {job.employment_type}
                      </span>
                    </div>
                    
                    <p className="text-xs text-secondary font-medium">
                      {job.company} • {job.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.slice(0, 4).map((skill, sIdx) => (
                      <span key={sIdx} className="text-[10px] bg-surface-low border border-outline-variant/60 rounded px-2 py-0.5 font-medium text-secondary">
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 4 && (
                      <span className="text-[10px] text-outline px-1.5 py-0.5">
                        +{job.skills.length - 4} more
                      </span>
                    )}
                  </div>

                  <div className="flex gap-4 text-xs text-secondary">
                    <span className="flex items-center gap-1"><Briefcase size={14} /> {job.experience_level}</span>
                    <span className="flex items-center gap-1"><DollarSign size={14} /> {job.salary}</span>
                  </div>
                </div>

                {/* Score and Apply Actions */}
                <div className="flex items-center gap-6 self-stretch lg:self-auto border-t lg:border-t-0 pt-4 lg:pt-0 border-outline-variant flex-wrap sm:flex-nowrap justify-between lg:justify-end">
                  
                  {/* Matching breakdown tags */}
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <span className="text-xs font-bold text-charcoal block">{matchInfo.overall}% Match</span>
                      <span className="text-[9px] text-secondary">Skills: {matchInfo.skills}% • Exp: {matchInfo.exp}%</span>
                    </div>
                    <MatchScore score={matchInfo.overall} size="md" />
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleSaveJob(job.id)}
                      className={`p-2.5 border rounded-xl transition-all ${
                        isSaved 
                          ? 'bg-amber-50 border-amber-500/30 text-amber-500 hover:bg-amber-100' 
                          : 'border-outline-variant text-secondary hover:text-primary hover:bg-surface-low'
                      }`}
                      title={isSaved ? 'Saved' : 'Save job'}
                    >
                      <Bookmark size={16} fill={isSaved ? 'currentColor' : 'transparent'} />
                    </button>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="px-4 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-xl shadow-sm transition-all"
                    >
                      View Details
                    </Link>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
