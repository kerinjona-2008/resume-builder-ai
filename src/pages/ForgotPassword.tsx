import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const ForgotPassword: React.FC = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const { error } = await resetPassword(email);
      if (error) {
        setErrorMsg(error.message || 'Failed to send password reset email.');
      } else {
        setSuccessMsg('Reset link sent! Please check your email inbox.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background text-charcoal antialiased">
      <main className="w-full max-w-[440px] bg-surface rounded-xl shadow-md border border-outline-variant p-8 flex flex-col items-center">
        
        {/* Back Link */}
        <div className="w-full text-left mb-6">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary transition-colors">
            <ArrowLeft size={14} />
            Back to Login
          </Link>
        </div>

        {/* Header / Branding */}
        <header className="text-center mb-6 w-full">
          <div className="flex justify-center items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-extrabold text-lg shadow-md">
              R
            </div>
            <h1 className="font-extrabold text-2xl text-primary tracking-tight">RecruitAI</h1>
          </div>
          <h2 className="text-md font-bold mb-1">Reset Password</h2>
          <p className="text-xs text-secondary leading-relaxed">
            Enter your email address and we'll send you a link to reset your account credentials.
          </p>
        </header>

        {/* Notifications */}
        {errorMsg && (
          <div className="w-full mb-5 p-3.5 bg-error/5 border border-error/20 rounded-xl flex items-start gap-2.5 text-xs text-error">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="w-full mb-5 p-3.5 bg-tertiary/5 border border-tertiary/20 rounded-xl flex items-start gap-2.5 text-xs text-tertiary">
            <CheckCircle size={16} className="mt-0.5 flex-shrink-0 text-tertiary" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Reset Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="space-y-1.5 w-full">
            <label className="block text-xs font-bold text-secondary uppercase tracking-wider" htmlFor="email">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-12 pl-11 pr-4 rounded-xl border border-outline-variant bg-surface-low focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none text-sm transition-all"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-primary disabled:bg-surface-container text-white disabled:text-outline font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm hover:bg-primary-container transition-colors"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send size={16} />
                Send Reset Link
              </>
            )}
          </button>
        </form>

      </main>
    </div>
  );
};
