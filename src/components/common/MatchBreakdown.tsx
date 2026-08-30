import React from 'react';

interface MatchBreakdownProps {
  skills: number;
  experience: number;
  education: number;
  keywords: number;
  responsibilities?: number;
}

export const MatchBreakdown: React.FC<MatchBreakdownProps> = ({
  skills,
  experience,
  education,
  keywords,
  responsibilities
}) => {
  const categories = [
    { label: 'Skills Match', value: skills, weight: '30%' },
    { label: 'Experience Match', value: experience, weight: '25%' },
    { label: 'Education Match', value: education, weight: '15%' },
    { label: 'Keyword Match', value: keywords, weight: '15%' },
  ];

  if (responsibilities !== undefined) {
    categories.push({ label: 'Responsibilities Match', value: responsibilities, weight: '15%' });
  }

  const getBarColor = (val: number) => {
    if (val > 70) return 'bg-tertiary';
    if (val >= 40) return 'bg-amber-500';
    return 'bg-error';
  };

  const getTextColor = (val: number) => {
    if (val > 70) return 'text-tertiary';
    if (val >= 40) return 'text-amber-600';
    return 'text-error';
  };

  return (
    <div className="space-y-4">
      {categories.map((cat, idx) => (
        <div key={idx} className="space-y-1">
          <div className="flex justify-between items-center text-sm font-medium text-secondary">
            <span className="flex items-center gap-1.5">
              {cat.label}
              <span className="text-[10px] text-outline px-1.5 py-0.2 bg-surface-low rounded border border-outline-variant">
                w: {cat.weight}
              </span>
            </span>
            <span className={`font-semibold ${getTextColor(cat.value)}`}>{cat.value}%</span>
          </div>
          <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${getBarColor(cat.value)} transition-all duration-700 ease-out`}
              style={{ width: `${cat.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
