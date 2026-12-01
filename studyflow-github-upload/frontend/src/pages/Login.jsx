import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }
    try {
      setIsSubmitting(true);
      const loggedInUser = await login(email, password);
      navigate(getDashboardPath(loggedInUser?.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSsoNotice = () => {
    setError('Please sign in below using your registered StudyFlow email and password.');
  };

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen relative flex flex-col justify-between overflow-x-hidden">
      {/* Background Ambient Glow Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary-fixed-dim/30 blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-secondary-fixed/40 blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full px-gutter-mobile sm:px-gutter py-space-md flex items-center justify-between">
        <NavLink to="/dashboard" className="flex items-center gap-space-sm">
          <img
            alt="StudyFlow Logo"
            className="h-8 w-8 object-contain rounded-lg"
            src="/studyflow-logo.svg"
          />
          <span className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">StudyFlow</span>
        </NavLink>
        <nav className="flex items-center gap-space-md sm:gap-space-lg">
          <NavLink
            to="/register"
            className="font-label-md text-label-md bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-lg transition-colors font-semibold"
          >
            Create Student Account
          </NavLink>
          <a
            className="hidden sm:inline font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
            href="#help"
            onClick={(e) => { e.preventDefault(); alert('StudyFlow Help Center: Support available 24/7 for enrolled students and faculty.'); }}
          >
            Help Center
          </a>
        </nav>
      </header>

      {/* Main Authentication Card */}
      <main className="relative z-10 w-full flex-1 flex items-center justify-center px-gutter-mobile sm:px-gutter py-space-lg">
        <div className="flex flex-col w-full items-center justify-center py-space-md sm:py-space-xl">
          <div className="relative w-full max-w-[480px]">
            {/* Ambient Glowing Orbs */}
            <div className="absolute -top-12 -left-10 w-64 h-64 bg-primary-fixed-dim/40 rounded-full blur-3xl pointer-events-none -z-10"></div>
            <div className="absolute -bottom-10 -right-8 w-60 h-60 bg-secondary-fixed/50 rounded-full blur-3xl pointer-events-none -z-10"></div>

            {/* Glass-Tint Card */}
            <div className="w-full bg-surface-container-lowest/95 backdrop-blur-md rounded-xl shadow-xl p-6 sm:p-10 transition-all duration-300 border border-surface-container/40">
              {/* Header */}
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-space-sm p-2 rounded-xl bg-surface-container-low shadow-sm">
                  <img
                    alt="StudyFlow Logo"
                    className="h-12 w-12 object-contain rounded-xl"
                    src="/studyflow-logo.svg"
                  />
                </div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary mb-1 font-bold">
                  Student Portal
                </span>
                <h1 className="font-headline-md text-headline-md text-on-surface font-bold">Welcome back to StudyFlow</h1>
                <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-sm">
                  Sign in to access your course deadlines, tasks, and study schedule.
                </p>
              </div>

              {/* Quick SSO Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mt-space-lg">
                <button
                  onClick={handleSsoNotice}
                  className="group flex items-center justify-center gap-space-sm py-2.5 px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-all duration-150 shadow-sm font-semibold"
                  type="button"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" fill="#4285F4"></path>
                    <path d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.15C3.25 21.37 7.31 24 12 24z" fill="#34A853"></path>
                    <path d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.27C.46 8.2 0 10.04 0 12s.46 3.8 1.27 5.42l4.01-3.15z" fill="#FBBC05"></path>
                    <path d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.63 1.27 6.58l4.01 3.15c.95-2.83 3.6-4.98 6.72-4.98z" fill="#EA4335"></path>
                  </svg>
                  <span className="font-label-md text-label-md">Google</span>
                </button>

                <button
                  onClick={handleSsoNotice}
                  className="group flex items-center justify-center gap-space-sm py-2.5 px-3 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-all duration-150 shadow-sm font-semibold"
                  type="button"
                >
                  <span className="material-symbols-outlined text-secondary text-lg">account_balance</span>
                  <span className="font-label-md text-label-md">Campus SSO</span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center my-space-lg">
                <div className="w-full h-px bg-surface-container-high"></div>
                <span className="absolute px-3 bg-surface-container-lowest font-label-sm text-label-sm text-on-surface-variant">
                  or sign in with email
                </span>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-2.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="university-email">
                      University Email
                    </label>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Institutional ID</span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-on-surface-variant pointer-events-none text-xl">
                      school
                    </span>
                    <input
                      className="w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/60 pl-10 pr-4 py-2.5 rounded-lg outline-none transition-all duration-200 shadow-inner font-body-md text-body-md focus:shadow-[0_0_0_2px_#7C3AED]"
                      id="university-email"
                      placeholder="student@university.edu"
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant/80 pl-1">
                    Use your recognized university domain (.edu, .ac.uk, etc.)
                  </p>
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="password-input">
                      Password
                    </label>
                    <a
                      className="font-label-sm text-label-sm text-primary hover:text-on-primary-fixed-variant transition-colors underline-offset-2 hover:underline"
                      href="#forgot"
                      onClick={(e) => { e.preventDefault(); alert('Password reset link sent to registered student email.'); }}
                    >
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-on-surface-variant pointer-events-none text-xl">
                      lock
                    </span>
                    <input
                      className="w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/60 pl-10 pr-11 py-2.5 rounded-lg outline-none transition-all duration-200 shadow-inner font-body-md text-body-md focus:shadow-[0_0_0_2px_#7C3AED]"
                      id="password-input"
                      placeholder="••••••••••••"
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      aria-label="Toggle password visibility"
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1 rounded-md transition-colors flex items-center justify-center cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg">
                        {showPassword ? 'visibility' : 'visibility_off'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                    <div className="relative flex items-center justify-center">
                      <input
                        checked={rememberMe}
                        onChange={() => setRememberMe(!rememberMe)}
                        className="peer sr-only"
                        id="rememberMe"
                        type="checkbox"
                      />
                      <div className="w-4 h-4 rounded bg-surface-container peer-checked:bg-tertiary-container transition-all flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-on-tertiary text-xs opacity-0 peer-checked:opacity-100 transition-opacity font-bold">
                          check
                        </span>
                      </div>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors">
                      Remember me for 30 days
                    </span>
                  </label>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container"></span>
                    Sync ready
                  </span>
                </div>

                {/* Submit Button */}
                <button
                  className="w-full mt-2 py-3 px-space-md rounded-lg font-label-lg text-label-lg text-on-primary bg-primary hover:bg-primary-container active:scale-[0.99] transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Signing In...' : 'Sign In to StudyFlow'}</span>
                  <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </button>
              </form>

              {/* Account Registration Link Footer */}
              <div className="mt-space-lg pt-space-md bg-surface-container-low rounded-lg p-3 text-center">
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Don't have an account yet?{' '}
                  <NavLink
                    to="/register"
                    className="font-label-md text-label-md text-primary font-semibold hover:text-on-primary-fixed-variant transition-colors ml-1 inline-block"
                  >
                    Create an account / Sign up for free
                  </NavLink>
                </p>
              </div>

              {/* Trust Seal */}
              <div className="mt-space-lg flex items-center justify-center gap-2 text-on-surface-variant/80">
                <span className="material-symbols-outlined text-base text-tertiary">verified_user</span>
                <span className="font-label-sm text-label-sm">Protected by University SSO & 256-bit encryption</span>
              </div>
            </div>

            {/* Active Schedule Preview Pill */}
            <div className="mt-space-md flex items-center justify-between px-4 py-2.5 rounded-lg bg-surface-container-lowest/80 backdrop-blur shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2 w-2 rounded-full bg-tertiary-container animate-pulse"></span>
                <span className="font-body-sm text-body-sm text-on-surface">Fall Quarter Active · 3 deliverables due within 48h</span>
              </div>
              <NavLink to="/tasks" className="font-label-sm text-label-sm text-primary font-semibold hover:underline">
                View Schedule →
              </NavLink>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full px-gutter-mobile sm:px-gutter py-space-md text-center">
        <div className="flex items-center justify-center gap-space-lg font-label-sm text-label-sm text-on-surface-variant">
          <a className="hover:text-on-surface transition-colors" href="#privacy">Privacy Policy</a>
          <span>•</span>
          <a className="hover:text-on-surface transition-colors" href="#terms">Terms of Service</a>
          <span>•</span>
          <a className="hover:text-on-surface transition-colors" href="#honor">Honor Code</a>
        </div>
      </footer>
    </div>
  );
}
