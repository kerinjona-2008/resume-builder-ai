import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, BarChart2, Briefcase, FileText, 
  Settings, LogOut, Menu, Bell, BookOpen, 
  BrainCircuit, Users, ClipboardCopy, FilePlus, ChevronRight, X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AIChat } from '../components/common/AIChat';
import { supabase } from '../lib/supabaseClient';
import { Notification } from '../types';
import { SAMPLE_NOTIFICATIONS } from '../data/sampleData';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Load notifications
  useEffect(() => {
    if (!user) return;

    const loadNotifications = async () => {
      try {
        const { data, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setNotifications(data || []);
      } catch (e) {
        console.warn('DB notification read failed, seeding fallback notifications');
        setNotifications(SAMPLE_NOTIFICATIONS);
      }
    };

    loadNotifications();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const markAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (user) {
      try {
        await supabase
          .from('notifications')
          .update({ read: true })
          .eq('user_id', user.id);
      } catch (e) {
        console.warn('Failed to mark notifications read in Supabase:', e);
      }
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Define Navigation Links based on role
  const isCandidate = profile?.role === 'candidate';

  const candidateLinks = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'AI CV Matching', path: '/cv-matching', icon: FilePlus },
    { label: 'Resume Analyzer', path: '/resume-analyzer', icon: BarChart2 },
    { label: 'Job Match', path: '/job-match', icon: BrainCircuit },
    { label: 'Recommended Jobs', path: '/jobs', icon: Briefcase },
    { label: 'Applications', path: '/applications', icon: ClipboardCopy },
    { label: 'Interview AI', path: '/interview', icon: BrainCircuit },
    { label: 'Resume Builder', path: '/resume-builder', icon: FileText },
    { label: 'Learning Center', path: '/learning', icon: BookOpen },
    { label: 'AI Insights', path: '/insights', icon: BarChart2 },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const recruiterLinks = [
    { label: 'Recruiter Dashboard', path: '/recruiter', icon: LayoutDashboard },
    { label: 'Candidates', path: '/candidates', icon: Users },
    { label: 'Job Posts', path: '/job-posts', icon: Briefcase },
    { label: 'Job Posting', path: '/job-post', icon: FilePlus },
    { label: 'Applications', path: '/applications', icon: ClipboardCopy },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  const navLinks = isCandidate ? candidateLinks : recruiterLinks;

  return (
    <div className="flex min-h-screen bg-background text-charcoal w-full">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[280px] bg-surface border-r border-outline-variant shadow-sm fixed top-0 bottom-0 left-0 z-40 p-md">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold shadow-md">
            R
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-primary leading-none tracking-tight">RecruitAI</h1>
            <span className="text-[10px] text-secondary font-medium tracking-wide">Intelligence in Talent</span>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-secondary hover:text-primary hover:bg-surface-low'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-secondary group-hover:text-primary'} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer info & Logout */}
        <div className="pt-4 border-t border-outline-variant mt-auto">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-error hover:bg-error-container/20 transition-all text-left"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Main Page Container */}
      <div className="flex-1 flex flex-col md:pl-[280px] w-full min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 bg-surface/85 backdrop-blur-md border-b border-outline-variant h-16 px-md md:px-lg flex items-center justify-between z-30 shadow-sm">
          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 hover:bg-surface-low rounded-lg text-secondary transition-colors"
          >
            <Menu size={20} />
          </button>

          {/* Quick Stats/Slogan */}
          <div className="hidden sm:block text-xs font-semibold text-secondary">
            AI-powered career matching, built around you.
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-4 ml-auto">
            {/* Notification Center */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 hover:bg-surface-low rounded-full text-secondary transition-colors relative"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-error text-white font-bold rounded-full text-[9px] flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-surface border border-outline-variant rounded-2xl shadow-xl z-50 p-3 animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-2 mb-2">
                    <h4 className="font-bold text-xs">Notifications</h4>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[10px] text-primary font-semibold hover:underline"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-secondary">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-2 rounded-xl border text-xs transition-colors ${
                            notif.read
                              ? 'bg-surface border-outline-variant/50 text-secondary'
                              : 'bg-primary/5 border-primary/20 text-charcoal'
                          }`}
                        >
                          <p className="font-bold mb-0.5">{notif.title}</p>
                          <p className="text-[11px] leading-relaxed">{notif.message}</p>
                          <span className="text-[9px] text-outline block mt-1">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary font-bold flex items-center justify-center text-sm shadow-inner uppercase">
                {profile?.name ? profile.name.slice(0, 2) : 'US'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-charcoal">{profile?.name || 'User'}</p>
                <p className="text-[10px] text-secondary capitalize font-semibold">{profile?.role || 'candidate'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-md md:p-lg max-w-7xl w-full mx-auto animate-in fade-in duration-300">
          {children}
        </main>
      </div>

      {/* 3. Mobile Navigation Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm transition-opacity duration-200" 
          />

          {/* Drawer Content */}
          <div className="relative flex flex-col w-[260px] bg-surface p-md h-full shadow-2xl animate-in slide-in-from-left duration-200 z-50">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold">
                  R
                </div>
                <h1 className="font-extrabold text-sm text-primary tracking-tight">RecruitAI</h1>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 hover:bg-surface-low rounded"
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 overflow-y-auto space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      active
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-secondary hover:text-primary hover:bg-surface-low'
                    }`}
                  >
                    <Icon size={16} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Logout button */}
            <div className="pt-4 border-t border-outline-variant mt-auto">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-medium text-error hover:bg-error-container/20 transition-all text-left"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Chat Assistant Button */}
      <AIChat />
    </div>
  );
};
