import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, isTeacher, getDashboardPath, logout } = useAuth();
  const { stats } = useTasks();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const homePath = getDashboardPath(user?.role);

  const navItems = isTeacher
    ? [
        { name: 'Teacher Dashboard', path: '/teacher', icon: 'school' },
        { name: 'Profile', path: '/profile', icon: 'account_circle' },
        { name: 'Settings', path: '/settings', icon: 'settings' },
      ]
    : [
        { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
        { name: 'My Tasks', path: '/tasks', icon: 'task_alt' },
        { name: 'Calendar', path: '/calendar', icon: 'calendar_today' },
        { name: 'Analytics', path: '/analytics', icon: 'insights' },
        { name: 'Profile', path: '/profile', icon: 'account_circle' },
        { name: 'Settings', path: '/settings', icon: 'settings' },
      ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-space-md bg-surface-container-lowest">
      {/* Top Branding & Navigation */}
      <div className="flex flex-col gap-space-lg">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-space-xs">
          <NavLink to={homePath} className="flex items-center gap-space-sm" onClick={onClose}>
            <img
              alt="StudyFlow Logo"
              className="h-8 w-8 object-contain rounded-lg"
              src="/studyflow-logo.svg"
            />
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">StudyFlow</span>
          </NavLink>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
              aria-label="Close sidebar"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-space-xs">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-space-sm px-space-md py-space-sm rounded-xl font-label-lg text-label-lg transition-all ${
                  isActive
                    ? 'bg-primary-container text-on-primary shadow-[0_4px_12px_rgba(124,58,237,0.12)]'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`
              }
            >
              <span className="material-symbols-outlined text-lg">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Widgets */}
      <div className="flex flex-col gap-space-md pt-space-md">
        {isTeacher ? (
          <div className="bg-surface-container-low rounded-xl p-space-md shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-space-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Portal Access</span>
              <span className="font-label-sm text-label-sm text-primary font-bold">TEACHER</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Monitor registered students and assign coursework.
            </p>
          </div>
        ) : (
          <div className="bg-surface-container-low rounded-xl p-space-md shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between mb-space-xs">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Weekly Quota</span>
              <span className="font-label-sm text-label-sm text-primary font-bold">{stats.completionRate}%</span>
            </div>
            <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mb-space-xs">
              <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${stats.completionRate}%` }}></div>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {stats.completed}/{stats.total} assignments completed
            </p>
          </div>
        )}

        {/* User Mini Profile */}
        <div className="flex items-center justify-between bg-surface-container-low rounded-xl p-space-sm">
          <NavLink to="/profile" onClick={onClose} className="flex items-center gap-space-sm min-w-0 hover:opacity-85 transition-opacity">
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              src={user?.avatar || '/default-avatar.svg'}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/default-avatar.svg';
              }}
            />
            <div className="min-w-0">
              <p className="font-label-md text-label-md text-on-surface truncate font-semibold">{user?.name}</p>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {isTeacher ? 'Teacher · Faculty' : 'Student'}
              </p>
            </div>
          </NavLink>
          <button
            onClick={handleLogout}
            className="text-on-surface-variant hover:text-error hover:bg-error-container/20 p-space-xs rounded-lg transition-colors flex items-center justify-center"
            title="Log out"
            type="button"
          >
            <span className="material-symbols-outlined text-base">logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          <div className="relative w-64 max-w-[80vw] h-full bg-surface-container-lowest shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
