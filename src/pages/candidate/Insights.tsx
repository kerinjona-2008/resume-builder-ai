import React from 'react';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar, 
  XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';
import { TrendingUp, Award, Calendar, HelpCircle, BrainCircuit } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const Insights: React.FC = () => {
  const { profile } = useAuth();

  // Mock data for charts
  const matchTrendData = [
    { name: 'Week 1', score: 72 },
    { name: 'Week 2', score: 76 },
    { name: 'Week 3', score: 80 },
    { name: 'Week 4', score: 87 },
  ];

  const applicationsData = [
    { name: 'Applied', count: 12 },
    { name: 'Screening', count: 6 },
    { name: 'Interview', count: 4 },
    { name: 'Offer', count: 2 },
  ];

  const skillDemandData = [
    { skill: 'React', demand: 94 },
    { skill: 'TypeScript', demand: 91 },
    { skill: 'Docker', demand: 76 },
    { skill: 'AWS', demand: 70 },
    { skill: 'Node.js', demand: 65 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          AI Career Insights
        </h2>
        <p className="text-sm text-secondary">
          Analytics dashboard showing your applications, match score history, and skill demands.
        </p>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface p-5 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Average Match</span>
          <span className="text-xl font-bold text-charcoal block mt-1">82%</span>
          <span className="text-[10px] text-tertiary font-semibold flex items-center gap-1 mt-2">
            <TrendingUp size={12} />
            +4% this month
          </span>
        </div>

        <div className="bg-surface p-5 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Profile Score</span>
          <span className="text-xl font-bold text-charcoal block mt-1">{profile?.resume_score || 87}%</span>
          <span className="text-[10px] text-secondary font-medium block mt-2">ATS optimized ready</span>
        </div>

        <div className="bg-surface p-5 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Application Rate</span>
          <span className="text-xl font-bold text-charcoal block mt-1">45%</span>
          <span className="text-[10px] text-tertiary font-semibold block mt-2">Top 15% in candidates</span>
        </div>

        <div className="bg-surface p-5 rounded-2xl border border-outline-variant shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">Interview Rate</span>
          <span className="text-xl font-bold text-charcoal block mt-1">24%</span>
          <span className="text-[10px] text-primary font-semibold block mt-2">1 interview / 4 apps</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Match Trend over Time */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
            <TrendingUp size={16} className="text-primary" />
            Matching Score Trend
          </h3>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={matchTrendData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                <YAxis domain={[50, 100]} stroke="#9ca3af" fontSize={10} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#004ac6" strokeWidth={3} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Applications over stages */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
            <Calendar size={16} className="text-primary" />
            Applications Funnel Count
          </h3>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationsData} margin={{ left: -20, right: 10, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                <YAxis stroke="#9ca3af" fontSize={10} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Skills Demand */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
            <BrainCircuit size={16} className="text-primary" />
            Market Demand for Your Core Skills (%)
          </h3>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillDemandData} layout="vertical" margin={{ left: 10, right: 10, top: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" domain={[0, 100]} stroke="#9ca3af" fontSize={10} />
                <YAxis dataKey="skill" type="category" stroke="#9ca3af" fontSize={10} />
                <Tooltip />
                <Bar dataKey="demand" fill="#006242" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
