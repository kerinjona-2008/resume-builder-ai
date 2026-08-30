import React from 'react';

interface MatchScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
}

export const MatchScore: React.FC<MatchScoreProps> = ({ score, size = 'md', showLabel = false }) => {
  // Set dimensions based on size
  let dimensions = { stroke: 4, radius: 18, classSize: 'w-10 h-10', textSize: 'text-xs' };
  
  if (size === 'sm') {
    dimensions = { stroke: 3, radius: 12, classSize: 'w-7 h-7', textSize: 'text-[9px]' };
  } else if (size === 'lg') {
    dimensions = { stroke: 6, radius: 36, classSize: 'w-20 h-20', textSize: 'text-lg font-bold' };
  } else if (size === 'xl') {
    dimensions = { stroke: 8, radius: 52, classSize: 'w-32 h-32', textSize: 'text-2xl font-extrabold' };
  }

  const normalizedScore = Math.min(100, Math.max(0, score));
  const circumference = 2 * Math.PI * dimensions.radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  // Semantic color coding
  let strokeColor = 'stroke-error';
  let textColor = 'text-error';
  let bgColor = 'bg-error/10';
  let borderColor = 'border-error/20';

  if (normalizedScore >= 40 && normalizedScore <= 70) {
    strokeColor = 'stroke-amber-500';
    textColor = 'text-amber-600';
    bgColor = 'bg-amber-500/10';
    borderColor = 'border-amber-500/20';
  } else if (normalizedScore > 70) {
    strokeColor = 'stroke-tertiary';
    textColor = 'text-tertiary';
    bgColor = 'bg-tertiary/10';
    borderColor = 'border-tertiary/20';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`relative flex items-center justify-center ${dimensions.classSize}`}>
        <svg className="w-full h-full transform -rotate-90">
          {/* Track */}
          <circle
            className="text-surface-container stroke-current"
            strokeWidth={dimensions.stroke}
            fill="transparent"
            r={dimensions.radius}
            cx="50%"
            cy="50%"
          />
          {/* Progress */}
          <circle
            className={`${strokeColor} transition-all duration-500 ease-out`}
            strokeWidth={dimensions.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            r={dimensions.radius}
            cx="50%"
            cy="50%"
          />
        </svg>
        {/* Score text in center */}
        <span className={`absolute font-semibold ${textColor} ${dimensions.textSize}`}>
          {normalizedScore}%
        </span>
      </div>
      {showLabel && (
        <span className={`mt-2 font-medium text-sm px-2 py-0.5 rounded-full ${textColor} ${bgColor} border ${borderColor}`}>
          {normalizedScore > 85 ? 'Excellent Match' : normalizedScore > 70 ? 'Good Match' : normalizedScore > 40 ? 'Fair Match' : 'Poor Match'}
        </span>
      )}
    </div>
  );
};
