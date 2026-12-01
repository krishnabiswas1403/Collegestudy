import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Registration() {
  const { register, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [major, setMajor] = useState('cs');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password requirements calculation
  const hasLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const hasUpper = /[A-Z]/.test(password);

  const strengthScore = [hasLength, hasNumber, hasSymbol, hasUpper].filter(Boolean).length;
  let strengthLabel = 'Weak';
  let strengthClass = 'text-error';
  if (strengthScore === 4) {
    strengthLabel = 'Strong';
    strengthClass = 'text-tertiary';
  } else if (strengthScore >= 2) {
    strengthLabel = 'Medium';
    strengthClass = 'text-secondary';
  }

  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!termsAgreed) {
      setError('Please agree to the Terms of Service and Honor Code.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    const majorLabels = {
      cs: 'Computer Science (B.S.)',
      bio: 'Biology & Pre-Medicine',
      econ: 'Economics & Data Analytics',
      eng: 'Mechanical Engineering',
      psych: 'Psychology & Behavioral Sciences',
    };

    try {
      setIsSubmitting(true);
      const registeredUser = await register({
        fullName,
        email,
        password,
        major: majorLabels[major] || 'Computer Science',
      });
      navigate(getDashboardPath(registeredUser?.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-surface font-body-md text-on-surface antialiased min-h-screen relative flex flex-col justify-between overflow-x-hidden">
      {/* Background glow orbs */}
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
        <nav className="flex items-center gap-space-lg">
          <NavLink to="/login" className="font-label-md text-label-md text-primary font-semibold hover:underline">
            Sign In
          </NavLink>
        </nav>
      </header>

      {/* Main Container */}
      <main className="relative z-10 w-full flex-1 flex items-center justify-center px-gutter-mobile sm:px-gutter py-space-lg">
        <div className="flex flex-col w-full max-w-6xl mx-auto py-space-sm">
          <div className="relative w-full">
            <div className="absolute -top-16 left-1/4 w-72 h-72 rounded-full bg-primary-fixed-dim/20 blur-2xl pointer-events-none -z-10"></div>
            <div className="absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-secondary-fixed/30 blur-2xl pointer-events-none -z-10"></div>

            {/* Main Container Card */}
            <div className="w-full bg-surface-container-lowest rounded-xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-surface-container/50">
              {/* Left Column: Ambient Motivation & Student Proof Bento */}
              <div className="lg:col-span-5 bg-surface-container-low p-space-lg sm:p-space-xl flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-12 -left-12 w-48 h-48 bg-primary-fixed/40 rounded-full blur-xl pointer-events-none"></div>
                <div className="absolute bottom-4 right-0 w-56 h-56 bg-secondary-fixed/50 rounded-full blur-xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col gap-space-lg">
                  {/* Student Advantage Pill */}
                  <div className="inline-flex items-center gap-space-xs px-space-sm py-1 bg-surface-container-lowest shadow-sm rounded-full w-fit">
                    <span className="material-symbols-outlined text-primary text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>
                      verified
                    </span>
                    <span className="font-label-md text-label-md text-primary font-semibold">Campus Partnership Program</span>
                  </div>

                  {/* Editorial Quote */}
                  <div className="flex flex-col gap-space-xs">
                    <h2 className="font-headline-md text-headline-md text-on-surface leading-snug font-bold">
                      Turn syllabus panic into structured calm.
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Synchronize assignments, balance final exam prep, and hit your GPA targets with intelligent daily pacing.
                    </p>
                  </div>

                  {/* University Perks Highlight Card */}
                  <div className="p-space-md bg-surface-container-lowest/90 backdrop-blur rounded-lg shadow-sm flex items-start gap-space-sm">
                    <div className="p-2 bg-primary-fixed rounded-lg text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>
                        school
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-lg text-label-lg text-on-surface font-semibold">Campus Tier Access</span>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Free for verified students with unlimited task tracking, dynamic calendar sync, and cohort study circles.
                      </p>
                    </div>
                  </div>

                  {/* Mini Academic Progress Visualizer Widget */}
                  <div className="p-space-md bg-surface-container-lowest rounded-lg shadow-sm flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-label-md text-label-md text-on-surface-variant font-medium">CURRENT TERM VELOCITY</span>
                      <span className="font-label-md text-label-md text-tertiary-container font-semibold">94% On Track</span>
                    </div>
                    <div className="w-full h-14 flex items-end justify-between gap-1.5 pt-2">
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-secondary-fixed rounded-t h-7"></div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">M</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-secondary-fixed rounded-t h-9"></div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">T</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-primary-fixed-dim rounded-t h-11"></div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">W</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-primary-container rounded-t h-12"></div>
                        <span className="font-label-sm text-label-sm text-primary font-bold text-xs">T</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-surface-variant rounded-t h-6"></div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">F</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-surface-variant rounded-t h-4"></div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">S</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Metric Footer */}
                <div className="relative z-10 pt-space-lg flex items-center gap-space-md">
                  <div className="flex -space-x-2 shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center font-label-md text-label-md text-primary font-bold shadow-sm">
                      AM
                    </div>
                    <div className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center font-label-md text-label-md text-secondary font-bold shadow-sm">
                      SK
                    </div>
                    <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center font-label-md text-label-md text-on-surface-variant font-bold shadow-sm">
                      +45k
                    </div>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                    Scholars across 420+ academic institutions
                  </span>
                </div>
              </div>

              {/* Right Column: Interactive Registration Form Flow */}
              <div className="lg:col-span-7 p-space-lg sm:p-space-xl flex flex-col justify-between">
                <div className="flex flex-col gap-space-lg">
                  {/* Header & Branding */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-space-sm">
                      <img
                        alt="StudyFlow Logo"
                        className="w-10 h-10 object-contain rounded-lg shadow-sm"
                        src="/studyflow-logo.svg"
                      />
                      <div>
                        <span className="font-label-sm text-label-sm tracking-wider uppercase text-primary font-bold block">
                          Academic Planner
                        </span>
                        <span className="font-title-md text-title-md text-on-surface font-bold">StudyFlow</span>
                      </div>
                    </div>
                    <span className="hidden sm:inline-flex items-center gap-1 px-space-sm py-1 bg-surface-container-high text-secondary font-label-sm text-label-sm rounded-full font-semibold">
                      <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
                      Free Student Access
                    </span>
                  </div>

                  {/* Title */}
                  <div className="flex flex-col gap-1">
                    <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                      Create your StudyFlow Account
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Join over 45,000 students managing courses and deadlines effortlessly.
                    </p>
                  </div>

                  {/* Stepper */}
                  <div className="w-full bg-surface-container-low rounded-lg p-space-xs flex items-center justify-between">
                    {/* Step 1 */}
                    <div className="flex-1 flex items-center gap-space-xs px-space-sm py-1.5 rounded-md bg-surface-container-lowest shadow-sm">
                      <div className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-sm text-label-sm font-bold">
                        1
                      </div>
                      <span className="font-label-md text-label-md text-primary font-semibold">Account Details</span>
                      <span className="material-symbols-outlined text-primary text-title-md ml-auto" style={{ fontVariationSettings: "'FILL' 1" }}>
                        arrow_right_alt
                      </span>
                    </div>
                    <div className="w-4 h-0.5 bg-surface-variant mx-1"></div>
                    {/* Step 2 */}
                    <div className="flex-1 flex items-center gap-space-xs px-space-sm py-1.5 opacity-60">
                      <div className="w-5 h-5 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-label-sm text-label-sm">
                        2
                      </div>
                      <span className="font-label-md text-label-md text-on-surface-variant">Course Setup</span>
                    </div>
                  </div>

                  {/* Error Alert */}
                  {error && (
                    <div className="p-2.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                      {error}
                    </div>
                  )}

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="fullName">
                        <span>Full Name</span>
                        <span className="text-tertiary font-normal text-label-sm font-medium">Verified format</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-space-md py-2.5 pl-10 pr-10 font-body-md text-body-md focus:outline-none focus:bg-surface-bright shadow-sm transition-all border border-surface-container focus:border-primary/40"
                          id="fullName"
                          placeholder="Your full legal or student name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-body-lg pointer-events-none">
                          person
                        </span>
                        <span className="material-symbols-outlined absolute right-3 text-tertiary text-title-md pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                          check_circle
                        </span>
                      </div>
                    </div>

                    {/* University Email */}
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="universityEmail">
                        <span>University Email</span>
                        <span className="text-on-surface-variant font-normal text-label-sm">Institutional address</span>
                      </label>
                      <div className="relative flex items-center">
                        <input
                          className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-space-md py-2.5 pl-10 pr-10 font-body-md text-body-md focus:outline-none focus:bg-surface-bright shadow-sm transition-all border border-surface-container focus:border-primary/40"
                          id="universityEmail"
                          placeholder="name@university.edu"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-body-lg pointer-events-none">
                          mail
                        </span>
                        <span className="material-symbols-outlined absolute right-3 text-tertiary text-title-md pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                          verified
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 px-space-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim"></span>
                        <span className="font-label-sm text-label-sm text-tertiary font-medium">
                          Valid .edu domain detected • Full student access unlocked
                        </span>
                      </div>
                    </div>

                    {/* Major Selector */}
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="majorSelect">
                        Major / Field of Study
                      </label>
                      <div className="relative flex items-center">
                        <select
                          className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-space-md py-2.5 pl-10 pr-10 font-body-md text-body-md focus:outline-none focus:bg-surface-bright appearance-none shadow-sm cursor-pointer transition-all border border-surface-container focus:border-primary/40"
                          id="majorSelect"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                        >
                          <option value="cs">Computer Science (B.S.)</option>
                          <option value="bio">Biology & Pre-Medicine</option>
                          <option value="econ">Economics & Data Analytics</option>
                          <option value="eng">Mechanical Engineering</option>
                          <option value="psych">Psychology & Behavioral Sciences</option>
                        </select>
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-body-lg pointer-events-none">
                          school
                        </span>
                        <span className="material-symbols-outlined absolute right-3 text-on-surface-variant text-title-md pointer-events-none">
                          expand_more
                        </span>
                      </div>
                    </div>

                    {/* Password Field & Interactive Strength Meter */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="passwordField">
                          Create Password
                        </label>
                        <span className={`font-label-sm text-label-sm font-bold ${strengthClass}`}>
                          {strengthLabel}
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <input
                          className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-space-md py-2.5 pl-10 pr-10 font-body-md text-body-md focus:outline-none focus:bg-surface-bright shadow-sm transition-all border border-surface-container focus:border-primary/40"
                          id="passwordField"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-body-lg pointer-events-none">
                          lock
                        </span>
                        <button
                          aria-label="Toggle password visibility"
                          className="material-symbols-outlined absolute right-3 text-on-surface-variant hover:text-on-surface text-title-md transition-colors"
                          onClick={() => setShowPassword(!showPassword)}
                          type="button"
                        >
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </button>
                      </div>

                      {/* 4 Interactive Strength Bars */}
                      <div className="flex flex-col gap-1.5 mt-1">
                        <div className="grid grid-cols-4 gap-1.5 w-full">
                          <div className={`h-1.5 rounded-full transition-all ${hasLength ? 'bg-tertiary' : 'bg-surface-variant'}`}></div>
                          <div className={`h-1.5 rounded-full transition-all ${hasNumber ? 'bg-tertiary' : 'bg-surface-variant'}`}></div>
                          <div className={`h-1.5 rounded-full transition-all ${hasSymbol ? 'bg-tertiary' : 'bg-surface-variant'}`}></div>
                          <div className={`h-1.5 rounded-full transition-all ${hasUpper ? 'bg-tertiary' : 'bg-surface-variant'}`}></div>
                        </div>
                        <div className="flex items-center justify-between text-label-sm font-label-sm text-on-surface-variant px-space-xs text-xs">
                          <span className={hasLength ? 'text-tertiary font-semibold' : ''}>8+ chars</span>
                          <span className={hasNumber ? 'text-tertiary font-semibold' : ''}>Number</span>
                          <span className={hasSymbol ? 'text-tertiary font-semibold' : ''}>Symbol</span>
                          <span className={hasUpper ? 'text-tertiary font-semibold' : ''}>Uppercase</span>
                        </div>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="confirmPasswordField">
                          Confirm Password
                        </label>
                        {passwordsMatch && (
                          <span className="text-tertiary font-label-sm text-label-sm font-semibold">Passwords match</span>
                        )}
                      </div>
                      <div className="relative flex items-center">
                        <input
                          className="w-full bg-surface-container-lowest text-on-surface rounded-lg px-space-md py-2.5 pl-10 pr-10 font-body-md text-body-md focus:outline-none focus:bg-surface-bright shadow-sm transition-all border border-surface-container focus:border-primary/40"
                          id="confirmPasswordField"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-body-lg pointer-events-none">
                          lock_reset
                        </span>
                        {passwordsMatch && (
                          <span className="material-symbols-outlined absolute right-3 text-tertiary text-title-md pointer-events-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Policy Agreement Checkbox */}
                    <div className="flex items-start gap-space-sm pt-space-xs">
                      <label className="relative flex items-center cursor-pointer pt-0.5">
                        <input
                          checked={termsAgreed}
                          onChange={() => setTermsAgreed(!termsAgreed)}
                          className="peer sr-only"
                          id="termsAgreement"
                          type="checkbox"
                        />
                        <div className="w-5 h-5 bg-surface-container-low peer-checked:bg-tertiary rounded flex items-center justify-center transition-colors shadow-sm">
                          <span className="material-symbols-outlined text-on-tertiary text-body-md font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check
                          </span>
                        </div>
                      </label>
                      <label className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer select-none" htmlFor="termsAgreement">
                        I agree to the <span className="text-primary font-semibold hover:underline">Terms of Service</span>,{' '}
                        <span className="text-primary font-semibold hover:underline">Honor Code</span>, and{' '}
                        <span className="text-primary font-semibold hover:underline">Privacy Policy</span>.
                      </label>
                    </div>

                    {/* Submit CTA */}
                    <button
                      className="w-full mt-space-xs bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg py-3 px-space-lg rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-space-sm group font-semibold active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      <span>{isSubmitting ? 'Creating Account...' : 'Create Account & Start Organizing'}</span>
                      <span className="material-symbols-outlined text-title-md group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </button>
                  </form>
                </div>

                {/* Footer Sign-in Link */}
                <div className="pt-space-lg text-center">
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Already have an account?{' '}
                    <NavLink to="/login" className="text-primary font-semibold hover:underline ml-1">
                      Sign in here
                    </NavLink>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full px-gutter py-space-md text-center">
        <div className="flex items-center justify-center gap-space-lg font-label-sm text-label-sm text-on-surface-variant">
          <a className="hover:text-on-surface transition-colors" href="#privacy">Privacy Policy</a>
          <span>•</span>
          <a className="hover:text-on-surface transition-colors" href="#terms">Terms of Service</a>
          <span>•</span>
          <a className="hover:text-on-surface transition-colors" href="#honor">Student Academic Pledge</a>
        </div>
      </footer>
    </div>
  );
}
