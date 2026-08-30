import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { DashboardLayout } from './layouts/DashboardLayout';

// Auth pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';

// Settings (shared)
import { Settings } from './pages/Settings';

// Candidate pages
import { CandidateDashboard } from './pages/candidate/Dashboard';
import { CVMatching } from './pages/candidate/CVMatching';
import { ResumeAnalyzer } from './pages/candidate/ResumeAnalyzer';
import { JobMatch } from './pages/candidate/JobMatch';
import { JobSearch } from './pages/candidate/JobSearch';
import { JobDetails } from './pages/candidate/JobDetails';
import { Applications } from './pages/candidate/Applications';
import { InterviewAI } from './pages/candidate/InterviewAI';
import { ResumeBuilder } from './pages/candidate/ResumeBuilder';
import { LearningCenter } from './pages/candidate/LearningCenter';
import { Insights } from './pages/candidate/Insights';

// Recruiter pages
import { RecruiterDashboard } from './pages/recruiter/Dashboard';
import { CandidateSearch } from './pages/recruiter/CandidateSearch';
import { JobPosting } from './pages/recruiter/JobPosting';

// ─── Loading screen ───────────────────────────────────────────────────────────
const LoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-lg animate-pulse">
        R
      </div>
      <p className="text-sm text-secondary font-medium animate-pulse">Loading RecruitAI...</p>
    </div>
  </div>
);

// ─── Protected Route wrapper ──────────────────────────────────────────────────
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return <DashboardLayout>{children}</DashboardLayout>;
};

// ─── Role Gate: only allow specific role ─────────────────────────────────────
const RoleRoute: React.FC<{
  children: React.ReactNode;
  allowedRole: 'candidate' | 'recruiter';
}> = ({ children, allowedRole }) => {
  const { profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  if (profile && profile.role !== allowedRole) {
    // Redirect to appropriate dashboard
    return <Navigate to={profile.role === 'recruiter' ? '/recruiter' : '/'} replace />;
  }

  return <>{children}</>;
};

// ─── Root redirect based on role ─────────────────────────────────────────────
const RootRedirect: React.FC = () => {
  const { user, profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role === 'recruiter') return <Navigate to="/recruiter" replace />;
  return <Navigate to="/dashboard" replace />;
};

// ─── App ──────────────────────────────────────────────────────────────────────
const App: React.FC = () => {
  return (
    <Routes>
      {/* ── Public Routes ── */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* ── Root → role-based redirect ── */}
      <Route path="/" element={<RootRedirect />} />

      {/* ── Candidate Routes ── */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <CandidateDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/cv-matching"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <CVMatching />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume-analyzer"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <ResumeAnalyzer />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-match"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <JobMatch />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <JobSearch />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/jobs/:id"
        element={
          <ProtectedRoute>
            <JobDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute>
            <Applications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <InterviewAI />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume-builder"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <ResumeBuilder />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/learning"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <LearningCenter />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/insights"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="candidate">
              <Insights />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      {/* ── Recruiter Routes ── */}
      <Route
        path="/recruiter"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="recruiter">
              <RecruiterDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="recruiter">
              <CandidateSearch />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-post"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="recruiter">
              <JobPosting />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-posts"
        element={
          <ProtectedRoute>
            <RoleRoute allowedRole="recruiter">
              <JobSearch />
            </RoleRoute>
          </ProtectedRoute>
        }
      />

      {/* ── Shared Settings Route ── */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* ── Catch-all ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
