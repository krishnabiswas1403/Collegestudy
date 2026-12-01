import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

export default function StudentProfile() {
  const { user, isTeacher, updateProfile, toggleNotification, logout } = useAuth();
  const { stats } = useTasks();
  const navigate = useNavigate();

  // Local state for editable form
  const [formData, setFormData] = useState({
    name: user?.name || '',
    major: user?.major || '',
    gradDate: user?.gradDate || 'spring-2026',
    bio: user?.bio || '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        major: user.major || '',
        gradDate: user.gradDate || 'spring-2026',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
      triggerToast('Profile & academic settings updated successfully!');
    } catch (err) {
      triggerToast(err.message || 'Failed to update profile.');
    }
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3500);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col w-full pb-space-2xl">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
        <div>
          <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md uppercase tracking-wider mb-space-xs font-semibold">
            <span className="material-symbols-outlined text-base">manage_accounts</span>
            <span>Account & Academic Hub</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            {isTeacher ? 'Teacher Profile & Account Settings' : 'Student Profile & Academic Settings'}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Manage your academic details, preferences, notifications, and connected university accounts.
          </p>
        </div>

        <div className="flex items-center gap-space-sm self-start md:self-auto">
          <span className="inline-flex items-center gap-1.5 px-space-md py-space-xs rounded-full bg-tertiary-container/10 text-tertiary-container font-label-md text-label-md font-semibold">
            <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
            Term in Session · W6
          </span>
          <span className="text-outline-variant font-label-md text-label-md">ID: {user.studentId}</span>
        </div>
      </div>

      {/* Hero Profile Overview Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-surface-container-high/60 shadow-[0_4px_24px_rgba(124,58,237,0.06)] p-space-lg md:p-space-xl mb-space-xl">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-primary-fixed/30 blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -bottom-20 w-64 h-64 rounded-full bg-secondary-fixed/40 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-space-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-lg">
            {/* Avatar with Camera Overlay */}
            <div className="relative group flex-shrink-0">
              <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-2xl overflow-hidden shadow-[0_8px_20px_rgba(15,23,42,0.08)] bg-surface-container-highest">
                <img
                  alt={`${user.name || 'Student'} profile portrait`}
                  className="w-full h-full object-cover"
                  src={user.avatar || '/default-avatar.svg'}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/default-avatar.svg';
                  }}
                />
                <button
                  className="absolute inset-0 bg-inverse-surface/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-on-primary font-label-sm text-label-sm gap-1"
                  type="button"
                  onClick={() => triggerToast('Avatar update feature ready for camera/upload.')}
                >
                  <span className="material-symbols-outlined text-lg">photo_camera</span>
                  <span>Change</span>
                </button>
              </div>
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
                <span className="w-4 h-4 rounded-full bg-tertiary-container flex items-center justify-center" title="Active Student">
                  <span className="w-1.5 h-1.5 rounded-full bg-surface-container-lowest"></span>
                </span>
              </span>
            </div>

            {/* Profile Info */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-space-sm">
                <h2 className="font-headline-md text-headline-md text-on-surface font-bold">{user.name}</h2>
                <span className="inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                    verified
                  </span>
                  <span>{user.university} · Verified</span>
                </span>
              </div>
              <p className="font-title-md text-title-md text-on-surface-variant mt-1">{user.degree}</p>
              <div className="flex flex-wrap items-center gap-space-md text-on-surface-variant font-body-sm text-body-sm mt-2">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-primary">school</span>
                  {user.classYear}
                </span>
                <span className="w-1 h-1 rounded-full bg-outline"></span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-secondary">location_on</span>
                  {user.location}
                </span>
                <span className="w-1 h-1 rounded-full bg-outline"></span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-tertiary-container">schedule</span>
                  {user.timezone}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-space-sm self-start xl:self-center">
            <button
              onClick={() => {
                const formElem = document.getElementById('full-name');
                if (formElem) formElem.focus();
              }}
              className="flex items-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg shadow-[0_4px_12px_rgba(124,58,237,0.18)] transition-all font-semibold active:scale-95"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">edit</span>
              <span>Edit Profile</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-space-xs bg-surface-container-lowest text-error hover:bg-error-container/20 px-space-md py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm transition-all font-semibold"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md mt-space-xl pt-space-lg bg-surface-container-lowest/80 rounded-2xl p-space-md backdrop-blur-md shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          {/* Stat 1 */}
          <div className="flex flex-col gap-1 p-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
              Cumulative GPA
            </span>
            <div className="flex items-baseline gap-space-xs">
              <span className="font-display-lg text-display-lg text-on-surface tracking-tight font-bold">{user.gpa}</span>
              <span className="font-label-md text-label-md text-on-surface-variant">/ 4.00</span>
            </div>
            <span className="font-body-sm text-body-sm text-tertiary-container flex items-center gap-0.5 font-semibold">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              Top 5% in Dept
            </span>
          </div>

          {/* Stat 2 */}
          <div className="flex flex-col gap-1 p-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              Tasks Completed
            </span>
            <div className="flex items-baseline gap-space-xs">
              <span className="font-display-lg text-display-lg text-on-surface tracking-tight font-bold">{user.completedMilestones}</span>
              <span className="font-label-md text-label-md text-on-surface-variant">milestones</span>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant">Across 6 quarters</span>
          </div>

          {/* Stat 3 */}
          <div className="flex flex-col gap-1 p-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container"></span>
              On-Time Rate
            </span>
            <div className="flex items-baseline gap-space-xs">
              <span className="font-display-lg text-display-lg text-on-surface tracking-tight font-bold">{user.onTimeRate}</span>
              <span className="font-label-md text-label-md text-on-surface-variant">punctual</span>
            </div>
            <span className="font-body-sm text-body-sm text-tertiary-container flex items-center gap-0.5 font-semibold">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Zero late days used
            </span>
          </div>

          {/* Stat 4 */}
          <div className="flex flex-col gap-1 p-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
              Current Streak
            </span>
            <div className="flex items-baseline gap-space-xs">
              <span className="font-display-lg text-display-lg text-primary tracking-tight font-bold">{user.currentStreak}</span>
              <span className="font-label-md text-label-md text-on-surface-variant">days active</span>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-0.5 font-semibold">
              <span className="material-symbols-outlined text-sm text-primary">local_fire_department</span>
              Personal record: {user.personalBestStreak}d
            </span>
          </div>
        </div>
      </section>

      {/* Main Grid: Left Personal Form & Notifications, Right Courses & Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
        {/* Left Column (Col 7) */}
        <div className="lg:col-span-7 flex flex-col gap-space-xl">
          {/* Personal & Academic Information */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(124,58,237,0.03)]">
            <div className="flex items-center justify-between pb-space-md mb-space-lg bg-surface-container-low/50 -mx-space-lg -mt-space-lg p-space-lg rounded-t-2xl">
              <div className="flex items-center gap-space-sm">
                <span className="p-2 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">badge</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">
                    Personal & Academic Information
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Update your public profile and official registrar-linked details
                  </p>
                </div>
              </div>
              <span className="px-space-sm py-1 rounded-full bg-tertiary-container/10 text-tertiary-container font-label-sm text-label-sm flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-container"></span>
                Edit Mode Active
              </span>
            </div>

            <form onSubmit={handleProfileSave} className="flex flex-col gap-space-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                {/* Full Name */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="full-name">
                    <span>Full Name</span>
                    <span className="text-outline text-label-sm font-normal">Display name</span>
                  </label>
                  <input
                    className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg px-space-md py-space-sm focus:outline-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(167,139,250,0.35)] transition-all"
                    id="full-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                {/* Student ID */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="student-id">
                    <span>Student ID</span>
                    <span className="text-outline text-label-sm font-normal">Registrar Record</span>
                  </label>
                  <div className="relative flex items-center">
                    <input
                      className="w-full bg-surface-container-high/60 text-on-surface-variant font-body-md text-body-md rounded-lg px-space-md py-space-sm pr-9 cursor-not-allowed font-mono"
                      id="student-id"
                      readOnly
                      type="text"
                      value={user.studentId}
                    />
                    <span className="material-symbols-outlined absolute right-3 text-base text-outline" title="Verified by campus registrar">
                      lock
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                {/* University Email */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="email">
                    <span>University Email</span>
                    <span className="text-tertiary-container text-label-sm font-semibold flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-xs">verified</span> Primary
                    </span>
                  </label>
                  <div className="relative flex items-center">
                    <input
                      className="w-full bg-surface-container-high/60 text-on-surface-variant font-body-md text-body-md rounded-lg px-space-md py-space-sm pr-9 cursor-not-allowed"
                      id="email"
                      readOnly
                      type="email"
                      value={user.email}
                    />
                    <span className="material-symbols-outlined absolute right-3 text-base text-tertiary-container" title="Verified domain">
                      verified_user
                    </span>
                  </div>
                </div>

                {/* Expected Graduation */}
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="grad-date">
                    <span>Expected Graduation</span>
                    <span className="text-outline text-label-sm font-normal">Academic target</span>
                  </label>
                  <select
                    className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg px-space-md py-space-sm focus:outline-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(167,139,250,0.35)] transition-all"
                    id="grad-date"
                    value={formData.gradDate}
                    onChange={(e) => setFormData({ ...formData, gradDate: e.target.value })}
                  >
                    <option value="fall-2025">Fall 2025</option>
                    <option value="spring-2026">Spring 2026</option>
                    <option value="fall-2026">Fall 2026</option>
                    <option value="spring-2027">Spring 2027</option>
                  </select>
                </div>
              </div>

              {/* Major */}
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="major">
                  <span>Major / Academic Track</span>
                  <span className="text-outline text-label-sm font-normal">Department declaration</span>
                </label>
                <input
                  className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg px-space-md py-space-sm focus:outline-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(167,139,250,0.35)] transition-all"
                  id="major"
                  type="text"
                  value={formData.major}
                  onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                />
              </div>

              {/* Bio */}
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-on-surface flex items-center justify-between font-semibold" htmlFor="bio">
                  <span>Bio & Study Goals</span>
                  <span className="text-outline text-label-sm font-normal">Visible to project teams</span>
                </label>
                <textarea
                  className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-space-md focus:outline-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(167,139,250,0.35)] transition-all resize-none"
                  id="bio"
                  rows="3"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
                <span className="font-label-sm text-label-sm text-outline self-end">
                  {formData.bio.length} / 250 characters
                </span>
              </div>

              {/* Actions */}
              <div className="pt-space-md flex flex-wrap items-center justify-between gap-space-md">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      name: user.name,
                      major: user.major,
                      gradDate: user.gradDate,
                      bio: user.bio,
                    });
                    triggerToast('Form reset to saved profile.');
                  }}
                  className="px-space-md py-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-lg text-label-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-space-lg py-space-sm rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg shadow-[0_4px_12px_rgba(124,58,237,0.18)] transition-all font-semibold active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Notification Preferences */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(124,58,237,0.03)]">
            <div className="flex items-center justify-between mb-space-lg">
              <div className="flex items-center gap-space-sm">
                <span className="p-2 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">notifications_active</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">Notification Preferences</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Calibrate smart nudges without getting overwhelmed</p>
                </div>
              </div>
              <span className="text-outline-variant font-label-sm text-label-sm">
                {Object.values(user.notifications).filter(Boolean).length} of 3 active
              </span>
            </div>

            <div className="flex flex-col gap-space-md">
              {/* Notification 1 */}
              <label className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                <div className="flex items-start gap-space-sm pr-space-md">
                  <span className="material-symbols-outlined text-xl text-primary mt-0.5">mark_email_unread</span>
                  <div>
                    <p className="font-label-lg text-label-lg text-on-surface font-semibold">Email deadline reminders (24h before)</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Daily digest at 8:00 AM for tasks due within tomorrow</p>
                  </div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={user.notifications.email}
                    onChange={() => toggleNotification('email')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>

              {/* Notification 2 */}
              <label className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                <div className="flex items-start gap-space-sm pr-space-md">
                  <span className="material-symbols-outlined text-xl text-secondary mt-0.5">phone_iphone</span>
                  <div>
                    <p className="font-label-lg text-label-lg text-on-surface font-semibold">Mobile push notifications</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Urgent updates, study block starts, and room changes</p>
                  </div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={user.notifications.push}
                    onChange={() => toggleNotification('push')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>

              {/* Notification 3 */}
              <label className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
                <div className="flex items-start gap-space-sm pr-space-md">
                  <span className="material-symbols-outlined text-xl text-tertiary-container mt-0.5">auto_graph</span>
                  <div>
                    <p className="font-label-lg text-label-lg text-on-surface font-semibold">Weekly productivity digest</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Sunday evening breakdown of study streaks and completion velocity</p>
                  </div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={user.notifications.digest}
                    onChange={() => toggleNotification('digest')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column (Col 5) */}
        <div className="lg:col-span-5 flex flex-col gap-space-xl">
          {/* Current Course Enrollment */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(124,58,237,0.03)]">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="p-2 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">auto_stories</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">Current Course Enrollment</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">16 Units · Full-time enrollment</p>
                </div>
              </div>
              <button
                onClick={() => triggerToast('Course audit schedule refreshed.')}
                className="text-primary hover:text-primary-container font-label-md text-label-md flex items-center gap-0.5 font-semibold"
                type="button"
              >
                <span>Audit</span>
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </button>
            </div>

            <div className="flex flex-col gap-space-sm">
              {user.courses.map((course) => (
                <div
                  key={course.code}
                  className="flex items-center justify-between p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                >
                  <div className="flex items-center gap-space-sm min-w-0">
                    <div className={`w-10 h-10 rounded-lg ${course.color} font-label-sm text-label-sm flex items-center justify-center font-bold flex-shrink-0`}>
                      {course.tag}
                    </div>
                    <div className="min-w-0">
                      <p className="font-label-lg text-label-lg text-on-surface truncate font-semibold">
                        {course.code}: {course.name}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        {course.professor} · {course.room}
                      </p>
                    </div>
                  </div>
                  <span className="flex-shrink-0 ml-2 px-space-sm py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-medium">
                    {course.units} Units
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-space-md p-space-sm rounded-xl bg-surface-container flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-tertiary-container">sync</span>
                Synced with Axess Student Information System
              </span>
              <span className="text-outline">Oct 14</span>
            </div>
          </div>

          {/* Connected University Accounts */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg md:p-space-xl shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(124,58,237,0.03)]">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="p-2 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">hub</span>
                </span>
                <div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold">Connected University Accounts</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Sync assignments and schedules seamlessly</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              {user.connectedAccounts.map((acc) => (
                <div key={acc.id} className="flex items-center justify-between p-space-md rounded-xl bg-surface-container-low">
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className={`w-10 h-10 rounded-xl ${acc.color} flex items-center justify-center flex-shrink-0`}>
                      <span className="material-symbols-outlined text-xl">{acc.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-space-xs">
                        <p className="font-label-lg text-label-lg text-on-surface truncate font-semibold">{acc.name}</p>
                        <span className={`w-2 h-2 rounded-full ${acc.isLinked ? 'bg-tertiary-container' : 'bg-outline'}`}></span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{acc.sub}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => triggerToast(`${acc.name} status updated.`)}
                    className={`px-space-md py-1 rounded-lg font-label-md text-label-md transition-colors font-medium ${acc.isLinked
                        ? 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                        : 'bg-primary hover:bg-primary-container text-on-primary'
                      }`}
                    type="button"
                  >
                    {acc.isLinked ? 'Refresh' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Data Control & Privacy */}
          <div className="rounded-2xl p-space-lg bg-surface-container-low shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
            <div className="flex items-center gap-space-sm mb-space-sm">
              <span className="material-symbols-outlined text-lg text-outline">shield</span>
              <h4 className="font-label-lg text-label-lg text-on-surface font-semibold">Data Control & Privacy</h4>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Export your complete study archives, task histories, and personal course graphs at any time.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
              <button
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ user, stats }, null, 2));
                  const downloadAnchor = document.createElement('a');
                  downloadAnchor.setAttribute("href", dataStr);
                  downloadAnchor.setAttribute("download", `studyflow_archive_${user.studentId}.json`);
                  document.body.appendChild(downloadAnchor);
                  downloadAnchor.click();
                  downloadAnchor.remove();
                  triggerToast('Exported study data to JSON!');
                }}
                className="flex items-center gap-1.5 px-space-md py-space-xs rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors font-semibold shadow-sm"
                type="button"
              >
                <span className="material-symbols-outlined text-base">download</span>
                <span>Download My Study Data</span>
              </button>
              <button
                onClick={() => triggerToast('Account deletion protection enabled.')}
                className="text-error hover:underline font-label-md text-label-md px-space-xs py-space-xs font-semibold"
                type="button"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Real Toast Notification Popup */}
      <div
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-space-sm bg-inverse-surface text-inverse-on-surface px-space-lg py-space-sm rounded-xl shadow-[0_20px_25px_-5px_rgba(15,23,42,0.2)] transition-all duration-300 ${showToast ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-3'
          }`}
      >
        <span className="material-symbols-outlined text-tertiary-fixed">check_circle</span>
        <span className="font-body-md text-body-md font-medium">{toastMessage}</span>
      </div>
    </div>
  );
}
