import React, { useState } from 'react';
import {
  Mail,
  KeyRound,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { api } from '../../services/api.ts';
import { AdminUser } from '../../types/index.ts';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToSite }) => {
  const [email, setEmail] = useState('admin@arqambutt.com');
  const [password, setPassword] = useState('ArqamSecurePassword2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('admin@arqambutt.com');
    setPassword('ArqamSecurePassword2026!');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] bg-grid-pattern text-[var(--text-primary)] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Subtle warm ambient accents */}
      <div className="w-[440px] h-[440px] rounded-full bg-[var(--accent-lime)]/25 blur-[130px] pointer-events-none absolute -top-24 -right-24" />
      <div className="w-[360px] h-[360px] rounded-full bg-[#4B5E14]/10 blur-[120px] pointer-events-none absolute -bottom-24 -left-24" />

      <div className="relative z-10 w-full max-w-[440px]">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Portfolio</span>
        </button>

        <div className="editorial-card p-8 sm:p-10 shadow-xl shadow-[#14150F]/[0.06]">
          {/* Brand Header */}
          <div className="flex items-center gap-3.5 pb-6 mb-6 border-b border-[var(--border-subtle)]">
            <div className="w-11 h-11 rounded-xl bg-[#14150F] text-[var(--accent-lime)] flex items-center justify-center font-display font-bold text-base tracking-tight shrink-0">
              MU
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-display font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                Muhammad Umar
              </h1>
              <p className="text-[11px] font-mono text-[var(--accent-primary)] uppercase tracking-wider mt-0.5">
                QA Tester · Admin Console
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-display font-semibold text-[var(--text-primary)]">
              Sign in to QA Portfolio Dashboard
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Manage your profile, QA services, practice projects, skills, tools, and incoming messages.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl pl-10 pr-11 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-md transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-lime w-full mt-2 py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>Protected Admin Area</span>
            </span>
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[11px] font-mono font-semibold text-[var(--accent-primary)] hover:underline transition-colors"
            >
              Use Default Login
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] font-mono text-[var(--text-muted)] mt-6">
          QA Tester | Software Quality Assurance
        </p>
      </div>
    </div>
  );
};
