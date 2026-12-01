import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, stats, openCreateModal, toggleTaskComplete } = useTasks();

  // Pomodoro state
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [lmsSynced, setLmsSynced] = useState(false);

  // Local checklist items for quick interaction
  const [recentChecklist, setRecentChecklist] = useState({
    r1: true,
    r2: false,
    r3: false,
    r4: true,
  });

  const toggleCheck = (id) => {
    setRecentChecklist(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const upcomingDeadlines = tasks
    .filter(t => t.status !== 'completed')
    .slice(0, 4);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-fixed/60 via-surface-container-low to-secondary-fixed/40 p-space-lg shadow-sm">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-40 -bottom-16 w-48 h-48 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div className="space-y-space-xs">
            <div className="inline-flex items-center gap-space-xs px-space-sm py-0.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-sm text-primary">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              <span className="font-label-sm text-label-sm font-semibold tracking-wide uppercase">Active Academic Session</span>
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
              Good morning, {user.name.split(' ')[0]}! ☀️
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
              You have <span className="font-semibold text-primary">{stats.highUrgency} deadlines approaching</span> this week. Let's conquer today's study schedule with steady focus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-xs">
            <button
              onClick={openCreateModal}
              className="group flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container transition-all hover:scale-[1.02] active:scale-[0.98]"
              type="button"
            >
              <span className="material-symbols-outlined text-lg group-hover:rotate-90 transition-transform">add_circle</span>
              <span>Quick Task</span>
            </button>

            <button
              onClick={() => setPomodoroRunning(!pomodoroRunning)}
              className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-sm hover:bg-primary-fixed transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                timer
              </span>
              <span>
                {pomodoroRunning ? 'Pause Pomodoro' : 'Start Pomodoro'}{' '}
                <span className="text-xs opacity-75 font-normal">(25m)</span>
              </span>
            </button>

            <button
              onClick={() => {
                setLmsSynced(true);
                setTimeout(() => setLmsSynced(false), 3000);
              }}
              className="flex items-center gap-space-xs px-space-sm py-space-sm rounded-xl bg-surface-container-lowest/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-lowest transition-colors shadow-sm"
              title="Sync Canvas & Blackboard LMS"
              type="button"
            >
              <span className={`material-symbols-outlined text-lg ${lmsSynced ? 'text-tertiary-container animate-spin' : ''}`}>
                sync
              </span>
              <span className="hidden sm:inline font-label-md text-label-md">
                {lmsSynced ? 'Synced!' : 'Sync LMS'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {/* Total Tasks */}
        <div className="group relative bg-surface-container-lowest p-space-md rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-primary-fixed/50 text-primary">
              <span className="material-symbols-outlined text-xl">assignment</span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-space-xs py-0.5 rounded-full bg-primary-fixed/40 font-label-sm text-label-sm text-on-primary-fixed-variant">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              +4 this wk
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">{stats.total}</p>
            <div className="flex items-center justify-between mt-1">
              <p className="font-title-md text-body-md font-medium text-on-surface-variant">Total Tasks</p>
              <span className="font-label-sm text-label-sm text-primary font-semibold">85% planned</span>
            </div>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-space-sm overflow-hidden">
            <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: '78%' }}></div>
          </div>
        </div>

        {/* In Progress */}
        <div className="group relative bg-surface-container-lowest p-space-md rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-secondary-fixed/60 text-secondary">
              <span className="material-symbols-outlined text-xl">pending_actions</span>
            </div>
            <span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-error animate-ping"></span>
              {stats.highUrgency} urgent
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">{stats.inProgress}</p>
            <div className="flex items-center justify-between mt-1">
              <p className="font-title-md text-body-md font-medium text-on-surface-variant">In Progress</p>
              <span className="font-label-sm text-label-sm text-secondary font-semibold">{stats.highUrgency} urgent</span>
            </div>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-space-sm overflow-hidden">
            <div className="bg-secondary h-full rounded-full transition-all duration-500" style={{ width: '42%' }}></div>
          </div>
        </div>

        {/* Completed */}
        <div className="group relative bg-surface-container-lowest p-space-md rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-tertiary-fixed text-tertiary">
              <span className="material-symbols-outlined text-xl">task_alt</span>
            </div>
            <div className="relative w-7 h-7 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container-high stroke-current"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeWidth="3"
                ></path>
                <path
                  className="text-tertiary stroke-current"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeDasharray={`${stats.completionRate}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3"
                ></path>
              </svg>
              <span className="absolute font-label-sm text-label-sm text-tertiary font-bold text-[10px]">
                {stats.completionRate}%
              </span>
            </div>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">{stats.completed}</p>
            <div className="flex items-center justify-between mt-1">
              <p className="font-title-md text-body-md font-medium text-on-surface-variant">Completed</p>
              <span className="font-label-sm text-label-sm text-tertiary font-semibold">+3 vs last wk</span>
            </div>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-space-sm overflow-hidden">
            <div className="bg-tertiary h-full rounded-full transition-all duration-500" style={{ width: `${stats.completionRate}%` }}></div>
          </div>
        </div>

        {/* Study Streak */}
        <div className="group relative bg-surface-container-lowest p-space-md rounded-2xl shadow-sm hover:shadow-md transition-all">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-orange-100 text-orange-600">
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                local_fire_department
              </span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-space-xs py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold">
              🏆 Personal Best
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">
              {user?.currentStreak ?? stats.streakDays} <span className="font-headline-sm text-headline-sm font-semibold text-on-surface-variant">Days</span>
            </p>
            <div className="flex items-center justify-between mt-1">
              <p className="font-title-md text-body-md font-medium text-on-surface-variant">Study Streak</p>
              <span className="font-label-sm text-label-sm text-primary font-semibold">Keep going!</span>
            </div>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-space-sm overflow-hidden">
            <div className="bg-gradient-to-r from-orange-400 to-amber-500 h-full rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Charts & Deadlines, Right Focus & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-space-lg">
          {/* Weekly Productivity SVG Chart */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
              <div>
                <div className="flex items-center gap-space-xs">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Weekly Productivity</h2>
                  <span className="px-space-xs py-0.5 rounded-md bg-surface-container font-label-sm text-label-sm text-on-surface-variant">Oct 14 - 20</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Study duration & completed tasks vs daily 5h target</p>
              </div>
              <div className="flex items-center gap-space-md font-label-sm text-label-sm text-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary"></span>
                  <span>Study Hours</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-outline stroke-dasharray"></span>
                  <span>5h Target</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-secondary-container"></span>
                  <span>Tasks</span>
                </div>
              </div>
            </div>

            <div className="relative w-full h-64 pt-4">
              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 220">
                {/* Horizontal Grid lines */}
                <line stroke="#e6eeff" strokeWidth="1" x1="35" x2="685" y1="20" y2="20"></line>
                <line stroke="#e6eeff" strokeWidth="1" x1="35" x2="685" y1="65" y2="65"></line>
                <line stroke="#e6eeff" strokeWidth="1" x1="35" x2="685" y1="110" y2="110"></line>
                <line stroke="#e6eeff" strokeWidth="1" x1="35" x2="685" y1="155" y2="155"></line>
                <line stroke="#e6eeff" strokeWidth="1" x1="35" x2="685" y1="200" y2="200"></line>

                <text className="font-label-sm text-label-sm fill-outline text-xs" textAnchor="end" x="25" y="24">8h</text>
                <text className="font-label-sm text-label-sm fill-outline text-xs" textAnchor="end" x="25" y="69">6h</text>
                <text className="font-label-sm text-label-sm fill-outline text-xs" textAnchor="end" x="25" y="114">4h</text>
                <text className="font-label-sm text-label-sm fill-outline text-xs" textAnchor="end" x="25" y="159">2h</text>
                <text className="font-label-sm text-label-sm fill-outline text-xs" textAnchor="end" x="25" y="204">0h</text>

                {/* 5h target dashed line */}
                <line stroke="#7c3aed" strokeDasharray="4 4" strokeOpacity="0.45" strokeWidth="1.5" x1="35" x2="685" y1="87.5" y2="87.5"></line>

                {/* Mon */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#7c3aed" height="101.25" rx="6" width="28" x="75" y="98.75"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="89" y="218">Mon</text>
                  <circle cx="89" cy="98.75" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Tue */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#7c3aed" height="135" rx="6" width="28" x="165" y="65"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="179" y="218">Tue</text>
                  <circle cx="179" cy="65" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Wed */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#7c3aed" height="117" rx="6" width="28" x="255" y="83"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="269" y="218">Wed</text>
                  <circle cx="269" cy="83" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Thu */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#630ed4" height="157.5" rx="6" width="28" x="345" y="42.5"></rect>
                  <text className="font-label-sm text-label-sm fill-primary font-bold text-xs" textAnchor="middle" x="359" y="218">Thu</text>
                  <circle cx="359" cy="42.5" fill="#5bb8fe" r="5" stroke="#ffffff" strokeWidth="1.5"></circle>
                </g>
                {/* Fri */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#7c3aed" height="90" rx="6" width="28" x="435" y="110"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="449" y="218">Fri</text>
                  <circle cx="449" cy="110" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Sat */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed transition-colors" fill="#d2bbff" height="67.5" rx="6" width="28" x="525" y="132.5"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="539" y="218">Sat</text>
                  <circle cx="539" cy="132.5" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Sun */}
                <g className="transition-all hover:opacity-90 cursor-pointer">
                  <rect className="hover:fill-primary-fixed-dim transition-colors" fill="#7c3aed" height="112.5" rx="6" width="28" x="615" y="87.5"></rect>
                  <text className="font-label-sm text-label-sm fill-on-surface-variant font-medium text-xs" textAnchor="middle" x="629" y="218">Sun</text>
                  <circle cx="629" cy="87.5" fill="#5bb8fe" r="4"></circle>
                </g>
                {/* Trend line */}
                <polyline
                  fill="none"
                  points="89,98.75 179,65 269,83 359,42.5 449,110 539,132.5 629,87.5"
                  stroke="#5bb8fe"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                ></polyline>
              </svg>
            </div>

            <div className="mt-space-md pt-space-sm flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low/60 rounded-xl p-space-sm">
              <div className="flex items-center gap-space-md">
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Weekly Total</p>
                  <p className="font-headline-sm text-headline-sm font-bold text-on-surface">{stats.hoursTracked} hrs</p>
                </div>
                <div className="h-6 w-px bg-surface-container-high"></div>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Daily Average</p>
                  <p className="font-headline-sm text-headline-sm font-bold text-on-surface">4.95 hrs</p>
                </div>
              </div>
              <div className="flex items-center gap-space-xs text-tertiary font-label-md text-label-md">
                <span className="material-symbols-outlined text-base">check_circle</span>
                <span>On track to reach 35h weekly goal</span>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="p-space-xs bg-error-container/30 text-error rounded-lg">
                  <span className="material-symbols-outlined text-xl">alarm</span>
                </div>
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Upcoming Deadlines</h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Prioritized assignments due within 72 hours</p>
                </div>
              </div>
              <NavLink to="/tasks" className="font-label-md text-label-md text-primary hover:text-primary-container flex items-center gap-0.5 font-semibold">
                View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </NavLink>
            </div>

            <div className="flex flex-col gap-space-sm">
              {upcomingDeadlines.length === 0 ? (
                <div className="p-space-lg rounded-xl bg-surface-container-low/70 text-center">
                  <p className="font-title-md text-title-md text-on-surface font-semibold">All caught up!</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    No pending deadlines right now. Click Quick Task to create one.
                  </p>
                </div>
              ) : (
                upcomingDeadlines.map((task) => (
                <div
                  key={task.id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-space-md rounded-xl bg-surface-container-low/70 hover:bg-surface-container transition-all shadow-[0_1px_3px_rgba(15,23,42,0.04)] gap-space-sm"
                >
                  <div className="flex items-start sm:items-center gap-space-sm min-w-0">
                    <button
                      onClick={() => toggleTaskComplete(task.id)}
                      className="mt-0.5 sm:mt-0 flex-shrink-0 w-5 h-5 rounded-full border-2 border-outline hover:border-tertiary hover:bg-tertiary-fixed transition-colors flex items-center justify-center text-transparent hover:text-tertiary"
                      title="Mark as Completed"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-sm">check</span>
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-space-xs mb-0.5">
                        <span className="px-space-xs py-0.5 rounded font-label-sm text-label-sm font-semibold bg-primary-fixed text-on-primary-fixed">
                          {task.course}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-space-xs py-0.5 rounded font-label-sm text-label-sm font-semibold ${
                            task.priority === 'high'
                              ? 'bg-red-100 text-red-700'
                              : task.priority === 'medium'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              task.priority === 'high'
                                ? 'bg-red-600'
                                : task.priority === 'medium'
                                ? 'bg-amber-500'
                                : 'bg-sky-500'
                            }`}
                          ></span>
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                        </span>
                        <span className="px-space-xs py-0.5 rounded font-label-sm text-label-sm bg-surface-container text-on-surface-variant capitalize">
                          {task.status === 'inprogress' ? 'In Progress' : task.status}
                        </span>
                      </div>
                      <h3 className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors truncate font-semibold">
                        {task.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Due {task.dueDate} • {task.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-space-sm flex-shrink-0">
                    <span className="inline-flex items-center gap-1 px-space-sm py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-sm">schedule</span> {task.timeLeft || 'Approaching'}
                    </span>
                    <NavLink to="/tasks" className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors">
                      <span className="material-symbols-outlined text-base">arrow_forward</span>
                    </NavLink>
                  </div>
                </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-space-lg">
          {/* Today's Focus Timeline */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-xl">schedule</span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Today's Focus</h2>
              </div>
              <span className="font-label-sm text-label-sm text-primary bg-primary-fixed/50 px-space-xs py-0.5 rounded-full font-semibold">
                Tuesday
              </span>
            </div>

            <div className="relative pl-6 space-y-space-md before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
              {/* Item 1 */}
              <div className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-tertiary ring-4 ring-surface-container-lowest"></span>
                <div className="p-space-sm rounded-xl bg-surface-container-low/60 hover:bg-surface-container transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm font-semibold text-tertiary">09:00 - 10:20 AM</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-tertiary-fixed text-tertiary uppercase">Done</span>
                  </div>
                  <p className="font-label-lg text-label-lg font-semibold text-on-surface mt-0.5">CS 106B Lecture</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Gates B01 • Recursion Deep Dive</p>
                </div>
              </div>

              {/* Item 2 (Active Now) */}
              <div className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-surface-container-lowest animate-pulse"></span>
                <div className="p-space-sm rounded-xl bg-primary-fixed/20 border-l-2 border-primary">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm font-bold text-primary">11:00 - 12:30 PM</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary text-on-primary animate-pulse">Now</span>
                  </div>
                  <p className="font-label-lg text-label-lg font-semibold text-on-surface mt-0.5">Deep Work: Tree Structures</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Green Library Desk 4B • Pomodoro 2/3</p>
                </div>
              </div>

              {/* Item 3 */}
              <div className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-outline ring-4 ring-surface-container-lowest"></span>
                <div className="p-space-sm rounded-xl bg-surface-container-low/40">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">02:00 - 03:30 PM</span>
                    <span className="text-xs text-on-surface-variant">Study Group</span>
                  </div>
                  <p className="font-label-lg text-label-lg font-semibold text-on-surface mt-0.5">MATH 51 Section</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Old Union 212 • Problem Set Prep</p>
                </div>
              </div>

              {/* Item 4 */}
              <div className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-outline ring-4 ring-surface-container-lowest"></span>
                <div className="p-space-sm rounded-xl bg-surface-container-low/40">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">05:00 - 06:00 PM</span>
                    <span className="text-xs text-on-surface-variant">Office Hours</span>
                  </div>
                  <p className="font-label-lg text-label-lg font-semibold text-on-surface mt-0.5">PSYC 1 TA Review</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Jordan Hall • Draft Clarification</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Tasks Interactive Checklist */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm">
            <div className="flex items-center justify-between mb-space-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Recent Tasks</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Today</span>
            </div>

            <div className="flex flex-col gap-space-xs">
              {tasks.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-space-sm text-center">
                  No tasks yet. Add a task to track it here.
                </p>
              ) : (
                tasks.slice(0, 4).map((task) => {
                  const isDone = task.status === 'completed';
                  return (
                    <label
                      key={task.id}
                      className="flex items-center gap-space-sm p-space-xs rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleTaskComplete(task.id)}
                        className="w-4 h-4 rounded text-tertiary focus:ring-0 accent-tertiary cursor-pointer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`font-label-md text-label-md text-on-surface truncate ${isDone ? 'line-through text-opacity-50' : 'font-medium'}`}>
                          {task.title}
                        </p>
                        <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold bg-primary-fixed/60 text-primary">
                          {task.course || task.subject}
                        </span>
                      </div>
                      <span className={`font-label-sm text-label-sm ${isDone ? 'text-tertiary' : 'text-on-surface-variant'}`}>
                        {isDone ? 'Done' : task.status === 'inprogress' ? 'Active' : 'Pending'}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {/* Course Progress */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm">
            <div className="flex items-center justify-between mb-space-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Course Progress</h2>
              <span className="material-symbols-outlined text-outline text-lg">school</span>
            </div>

            <div className="flex flex-col gap-space-sm">
              <div>
                <div className="flex items-center justify-between text-body-sm font-medium mb-1">
                  <span className="text-on-surface">CS 106B: Programming Abstractions</span>
                  <span className="font-semibold text-primary">85%</span>
                </div>
                <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all duration-700" style={{ width: '85%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-body-sm font-medium mb-1">
                  <span className="text-on-surface">MATH 51: Linear Algebra</span>
                  <span className="font-semibold text-secondary">72%</span>
                </div>
                <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div className="bg-secondary-container h-full rounded-full transition-all duration-700" style={{ width: '72%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-body-sm font-medium mb-1">
                  <span className="text-on-surface">PSYC 1: Intro to Psychology</span>
                  <span className="font-semibold text-tertiary">94%</span>
                </div>
                <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div className="bg-tertiary-fixed-dim h-full rounded-full transition-all duration-700" style={{ width: '94%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
