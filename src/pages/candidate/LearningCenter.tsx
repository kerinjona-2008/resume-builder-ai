import React, { useState } from 'react';
import { BookOpen, Award, ArrowUpRight, CheckCircle2, Play, Compass } from 'lucide-react';
import { SAMPLE_COURSES } from '../../data/sampleData';
import { Course } from '../../types';

export const LearningCenter: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>(SAMPLE_COURSES);
  const [activeFilter, setActiveFilter] = useState<'all' | 'progress' | 'completed'>('all');

  const handleStartResumeCourse = (id: string) => {
    setCourses(prev =>
      prev.map(c => {
        if (c.id === id) {
          const nextProgress = c.progress >= 100 ? 100 : c.progress + 20;
          return { ...c, progress: nextProgress };
        }
        return c;
      })
    );
  };

  const filteredCourses = courses.filter(c => {
    if (activeFilter === 'progress') return c.progress > 0 && c.progress < 100;
    if (activeFilter === 'completed') return c.progress === 100;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          AI Learning Center
        </h2>
        <p className="text-sm text-secondary">
          Courses recommended by AI to cover your skill gaps and improve your match ratings.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-outline-variant">
        <button
          onClick={() => setActiveFilter('all')}
          className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
            activeFilter === 'all' ? 'border-primary text-primary' : 'border-transparent text-secondary'
          }`}
        >
          All Recommendations ({courses.length})
        </button>
        <button
          onClick={() => setActiveFilter('progress')}
          className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
            activeFilter === 'progress' ? 'border-primary text-primary' : 'border-transparent text-secondary'
          }`}
        >
          In Progress ({courses.filter(c => c.progress > 0 && c.progress < 100).length})
        </button>
        <button
          onClick={() => setActiveFilter('completed')}
          className={`pb-2.5 px-4 font-semibold text-xs border-b-2 transition-all ${
            activeFilter === 'completed' ? 'border-primary text-primary' : 'border-transparent text-secondary'
          }`}
        >
          Completed ({courses.filter(c => c.progress === 100).length})
        </button>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm hover:shadow transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              {/* Header */}
              <div className="flex justify-between items-start gap-3">
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-charcoal leading-snug">{course.title}</h3>
                  <p className="text-[11px] text-secondary font-medium">
                    {course.provider} • <span className="text-charcoal font-semibold">{course.duration}</span> • {course.difficulty}
                  </p>
                </div>
                <div className="p-2 bg-primary-fixed/20 text-primary rounded-lg flex-shrink-0">
                  <BookOpen size={18} />
                </div>
              </div>

              {/* Skills covered */}
              <div className="flex flex-wrap gap-1.5">
                {course.skills.map((s, idx) => (
                  <span key={idx} className="text-[9px] font-bold px-2 py-0.5 bg-surface-low text-secondary border border-outline-variant/65 rounded">
                    {s}
                  </span>
                ))}
              </div>

              {/* Recommendation Reason */}
              {course.recommendation_reason && (
                <div className="p-2.5 bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-600 rounded-xl leading-relaxed flex items-start gap-2">
                  <Compass size={14} className="mt-0.5 flex-shrink-0 text-amber-500" />
                  <span>{course.recommendation_reason}</span>
                </div>
              )}
            </div>

            {/* Progress & Action */}
            <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-[10px] text-secondary font-bold">
                  <span>Course Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => handleStartResumeCourse(course.id)}
                className={`px-3.5 py-2 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all ${
                  course.progress === 100
                    ? 'bg-tertiary/10 text-tertiary border border-tertiary/20'
                    : 'bg-primary text-white hover:bg-primary-container'
                }`}
              >
                {course.progress === 100 ? (
                  <>
                    <CheckCircle2 size={13} />
                    Done
                  </>
                ) : course.progress > 0 ? (
                  <>
                    <Play size={12} fill="white" />
                    Resume
                  </>
                ) : (
                  <>
                    <ArrowUpRight size={13} />
                    Enroll
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
