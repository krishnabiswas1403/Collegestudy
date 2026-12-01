import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TaskContext';

export default function Header({ onMenuClick }) {
  const { user, isTeacher } = useAuth();
  const { openCreateModal } = useTasks();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 px-gutter-mobile sm:px-gutter flex items-center justify-between transition-all">
      {/* Left: Mobile hamburger & Search bar */}
      <div className="flex items-center gap-space-sm sm:gap-space-md flex-1 max-w-lg">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>

        <div className="flex items-center gap-space-xs w-full bg-surface-container-lowest px-space-md py-space-xs rounded-lg shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <span className="material-symbols-outlined text-on-surface-variant text-lg">search</span>
          <input
            className="bg-transparent w-full font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
            placeholder="Search tasks, notes, courses..."
            type="text"
          />
        </div>
      </div>

      {/* Right: Semester badge, + Add Task, Notifications, Avatar */}
      <div className="flex items-center gap-space-xs sm:gap-space-md ml-2">
        <div className="hidden sm:flex items-center gap-space-xs bg-surface-container px-space-sm py-space-xs rounded-full">
          <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
          <span className="font-label-sm text-label-sm text-on-surface font-medium">
            {isTeacher ? 'Teacher Portal' : 'Fall 2025 Semester'}
          </span>
        </div>

        {isTeacher ? (
          <button
            onClick={() => navigate('/teacher')}
            className="flex items-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-sm sm:px-space-md py-space-xs rounded-lg font-label-lg text-label-lg transition-all shadow-[0_4px_12px_rgba(124,58,237,0.12)] active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-base">assignment_add</span>
            <span className="hidden xs:inline sm:inline">Assign Task</span>
          </button>
        ) : (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-sm sm:px-space-md py-space-xs rounded-lg font-label-lg text-label-lg transition-all shadow-[0_4px_12px_rgba(124,58,237,0.12)] active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span className="hidden xs:inline sm:inline">Add Task</span>
          </button>
        )}

        <button
          className="relative p-space-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors"
          type="button"
          aria-label="View notifications"
        >
          <span className="material-symbols-outlined text-xl">notifications</span>
          <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full ring-2 ring-surface"></span>
        </button>

        <NavLink to="/profile" className="flex items-center">
          <img
            alt="Profile"
            className="w-8 h-8 rounded-full object-cover shadow-[0_1px_3px_rgba(15,23,42,0.04)] ring-2 ring-transparent hover:ring-primary/40 transition-all"
            src={user.avatar || '/default-avatar.svg'}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/default-avatar.svg';
            }}
          />
        </NavLink>
      </div>
    </header>
  );
}
