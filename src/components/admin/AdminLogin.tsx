import React, { useState, useEffect } from 'react';
import {
  Mail,
  KeyRound,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  User
} from 'lucide-react';
import { api } from '../../services/api.ts';
import { AdminUser } from '../../types/index.ts';

interface AdminLoginProps {
  onLoginSuccess: (user: AdminUser) => void;
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToSite }) => {
  const [name, setName] = useState('Muhammad Umar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSetupStatus()
      .then((res) => setNeedsSetup(Boolean(res.needsSetup)))
      .catch(() => setNeedsSetup(false))
      .finally(() => setCheckingSetup(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (needsSetup) {
      if (password.length < 10) {
        setError('Please choose a password of at least 10 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = needsSetup
        ? await api.setupAdmin(name.trim() || 'Muhammad Umar', email.trim(), password)
        : await api.login(email.trim(), password);
      onLoginSuccess(res.user);
    } catch (err: any) {
      setError(err.message || (needsSetup ? 'Failed to create admin account.' : 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] bg-grid-pattern text-[var(--text-primary)] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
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
              {needsSetup ? 'Create Your Admin Account' : 'Sign in to QA Portfolio Dashboard'}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              {needsSetup
                ? 'First-time setup detected. Choose your admin email and a strong password to lock down your dashboard.'
                : 'Manage your profile, QA services, practice projects, skills, tools, and incoming messages.'}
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

          {checkingSetup ? (
            <div className="py-8 text-center text-xs font-mono text-[var(--text-muted)]">
              Checking admin configuration...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-name"
                    className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5"
                  >
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Muhammad Umar"
                      className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60 transition-all"
                    />
                  </div>
                </div>
              )}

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
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'At least 10 characters' : 'Enter your password'}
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

              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60 transition-all"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-lime w-full mt-2 py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>
                  {loading
                    ? needsSetup
                      ? 'Creating Account...'
                      : 'Signing In...'
                    : needsSetup
                    ? 'Complete Admin Setup'
                    : 'Sign In to Dashboard'}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Protected Admin Area · Encrypted Session
            </span>
          </div>
        </div>

        <p className="text-center text-[11px] font-mono text-[var(--text-muted)] mt-6">
          QA Tester | Software Quality Assurance
        </p>
      </div>
    </div>
  );
};
