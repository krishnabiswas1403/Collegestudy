import React, { useState, useMemo } from 'react';
import { useTasks } from '../context/TaskContext';

export default function TaskManagement() {
  const {
    tasks,
    stats,
    addTask,
    deleteTask,
    toggleTaskComplete,
    setTaskStatus,
    openCreateModal,
    openEditModal,
  } = useTasks();

  // Filters & View State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [isPriorityMenuOpen, setIsPriorityMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'
  const [showMetrics, setShowMetrics] = useState(true);

  // Quick Task Entry Form inside right sidebar
  const [quickTitle, setQuickTitle] = useState('Machine Learning Lab 3: Neural Networks');
  const [quickDesc, setQuickDesc] = useState('Implement convolutional layers and backpropagation using NumPy.');
  const [quickCourse, setQuickCourse] = useState('CS 229');
  const [quickDeadline, setQuickDeadline] = useState('Oct 24, 2025 · 11:59 PM');
  const [quickPriority, setQuickPriority] = useState('high');
  const [quickStatus, setQuickStatus] = useState('inprogress');

  const handleQuickTaskSubmit = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    try {
      await addTask({
        title: quickTitle,
        description: quickDesc,
        course: quickCourse,
        subject: quickCourse.split(' ')[0],
        dueDate: quickDeadline,
        priority: quickPriority,
        status: quickStatus,
        progress: quickStatus === 'completed' ? 100 : (quickStatus === 'inprogress' ? 50 : 0),
      });

      setQuickTitle('');
      setQuickDesc('');
    } catch (err) {
      console.error('Failed to add quick task:', err.message);
    }
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search
      const matchesSearch =
        !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));

      // Subject
      const matchesSubject =
        selectedSubject === 'all' ||
        task.subject.toUpperCase() === selectedSubject.toUpperCase();

      // Status
      const matchesStatus =
        selectedStatus === 'all' || task.status === selectedStatus;

      // Priority
      const matchesPriority =
        selectedPriority === 'all' || task.priority === selectedPriority;

      return matchesSearch && matchesSubject && matchesStatus && matchesPriority;
    });
  }, [tasks, searchQuery, selectedSubject, selectedStatus, selectedPriority]);

  // Subject pill list with live counts
  const subjects = [
    { id: 'all', label: 'All Subjects', count: tasks.length },
    { id: 'CS', label: 'Computer Science', count: tasks.filter(t => t.subject === 'CS').length },
    { id: 'MATH', label: 'Mathematics', count: tasks.filter(t => t.subject === 'MATH').length },
    { id: 'PSYC', label: 'Psychology', count: tasks.filter(t => t.subject === 'PSYC').length },
    { id: 'ENGL', label: 'Literature', count: tasks.filter(t => t.subject === 'ENGL').length },
    { id: 'PHYS', label: 'Physics', count: tasks.filter(t => t.subject === 'PHYS').length },
  ];

  const getPriorityLabel = () => {
    switch (selectedPriority) {
      case 'high': return 'High Priority';
      case 'medium': return 'Medium Priority';
      case 'low': return 'Low Priority';
      default: return 'All Priorities';
    }
  };

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Top Context Header & Key Metrics */}
      <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>
        <div className="absolute right-48 -bottom-20 h-48 w-48 rounded-full bg-secondary-container/10 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md tracking-wider uppercase mb-1 font-semibold">
              <span className="inline-block w-2 h-2 rounded-full bg-primary"></span>
              <span>Semester Academic Workspace</span>
              <span className="text-outline-variant font-normal">/</span>
              <span className="text-on-surface-variant font-medium">Fall 2025</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-bold">
              Task Management & Assignments
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
              Organize, filter, and track all your academic deliverables with calm focus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm">
            <button
              onClick={() => setShowMetrics(!showMetrics)}
              className="flex items-center gap-space-xs px-space-md py-space-sm rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-all"
              type="button"
            >
              <span className="material-symbols-outlined text-lg text-primary">analytics</span>
              <span>{showMetrics ? 'Hide Metrics' : 'Focus Metrics'}</span>
            </button>

            <button
              onClick={openCreateModal}
              className="flex items-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm transition-all hover:shadow-md active:scale-95"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">add_task</span>
              <span>+ Add New Task</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Metric Band */}
        {showMetrics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-md mt-space-lg pt-space-md border-t border-surface-container animate-in fade-in duration-200">
            <div className="flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined">assignment</span>
              </div>
              <div>
                <div className="font-label-sm text-label-sm text-on-surface-variant">Active Load</div>
                <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {stats.inProgress + stats.pending}{' '}
                  <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">due this week</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-xl bg-error-container/30 flex items-center justify-center text-error">
                <span className="material-symbols-outlined">priority_high</span>
              </div>
              <div>
                <div className="font-label-sm text-label-sm text-on-surface-variant">High Urgency</div>
                <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {stats.highUrgency}{' '}
                  <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">require immediate focus</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/30 flex items-center justify-center text-tertiary">
                <span className="material-symbols-outlined">task_alt</span>
              </div>
              <div>
                <div className="font-label-sm text-label-sm text-on-surface-variant">Term Velocity</div>
                <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {stats.completionRate}%{' '}
                  <span className="font-body-sm text-body-sm text-tertiary font-normal">{stats.completed} done</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-xl bg-secondary-fixed/40 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined">schedule</span>
              </div>
              <div>
                <div className="font-label-sm text-label-sm text-on-surface-variant">Study Time Tracked</div>
                <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  {stats.hoursTracked}{' '}
                  <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">hrs log</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filter & Controls Toolbar */}
      <div className="flex flex-col gap-space-md bg-surface-container-lowest p-space-md rounded-xl shadow-sm">
        {/* Top Row: Search, Priority Dropdown & View Mode Switcher */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-sm">
          {/* Search bar */}
          <div className="flex-1 flex items-center bg-surface-container-low px-space-md py-space-xs rounded-lg shadow-inner">
            <span className="material-symbols-outlined text-outline text-xl mr-space-sm">search</span>
            <input
              className="bg-transparent w-full font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
              placeholder="Search by task title, course, or tag..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-on-surface-variant hover:text-on-surface p-1 mr-1"
                aria-label="Clear search"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
            <span className="text-xs text-outline px-1.5 py-0.5 rounded bg-surface-container-highest uppercase font-mono">
              ⌘K
            </span>
          </div>

          <div className="flex items-center flex-wrap sm:flex-nowrap gap-space-sm">
            {/* Priority Dropdown */}
            <div className="relative inline-block text-left w-full sm:w-auto">
              <button
                onClick={() => setIsPriorityMenuOpen(!isPriorityMenuOpen)}
                className="w-full sm:w-44 flex items-center justify-between gap-space-xs bg-surface-container-low hover:bg-surface-container text-on-surface px-space-md py-space-sm rounded-lg font-label-md text-label-md transition-colors font-medium"
                type="button"
              >
                <span className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-base text-primary">filter_list</span>
                  <span>{getPriorityLabel()}</span>
                </span>
                <span className="material-symbols-outlined text-base">expand_more</span>
              </button>

              {isPriorityMenuOpen && (
                <div className="absolute right-0 mt-1 w-44 rounded-xl bg-surface-container-lowest shadow-xl z-30 p-space-xs flex flex-col gap-0.5 border border-surface-container">
                  {[
                    { id: 'all', label: 'All Priorities', dot: 'bg-outline' },
                    { id: 'high', label: 'High Priority', dot: 'bg-error' },
                    { id: 'medium', label: 'Medium Priority', dot: 'bg-secondary' },
                    { id: 'low', label: 'Low Priority', dot: 'bg-outline-variant' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSelectedPriority(opt.id);
                        setIsPriorityMenuOpen(false);
                      }}
                      className="text-left px-space-sm py-1.5 rounded-lg text-on-surface font-body-sm text-body-sm hover:bg-surface-container flex items-center gap-2 transition-colors"
                      type="button"
                    >
                      <span className={`w-2 h-2 rounded-full ${opt.dot}`}></span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View Switcher (List vs Kanban) */}
            <div className="flex items-center bg-surface-container-low p-1 rounded-lg">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-space-md py-1.5 rounded font-label-md text-label-md transition-all ${
                  viewMode === 'list'
                    ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-base">view_list</span>
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-1.5 px-space-md py-1.5 rounded font-label-md text-label-md transition-all ${
                  viewMode === 'kanban'
                    ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
                type="button"
              >
                <span className="material-symbols-outlined text-base">view_kanban</span>
                <span>Kanban Board</span>
              </button>
            </div>
          </div>
        </div>

        {/* Middle Row: Subject / Category Filter Pills */}
        <div className="flex items-center gap-space-xs overflow-x-auto pb-1 scrollbar-none">
          {subjects.map((subj) => {
            const isActive = selectedSubject.toLowerCase() === subj.id.toLowerCase();
            return (
              <button
                key={subj.id}
                onClick={() => setSelectedSubject(subj.id)}
                className={`px-space-md py-1 rounded-full font-label-md text-label-md transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
                type="button"
              >
                {subj.label} <span className="ml-1 opacity-80 text-xs font-normal">{subj.count}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom Row: Status Tabs */}
        <div className="flex items-center gap-space-sm border-t border-surface-container pt-space-sm overflow-x-auto">
          {[
            { id: 'all', label: 'All Tasks', count: tasks.length },
            { id: 'pending', label: 'Pending', count: tasks.filter(t => t.status === 'pending').length },
            { id: 'inprogress', label: 'In Progress', count: tasks.filter(t => t.status === 'inprogress').length },
            { id: 'completed', label: 'Completed', count: tasks.filter(t => t.status === 'completed').length },
          ].map((tab) => {
            const isActive = selectedStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                className={`relative py-1 px-space-sm font-label-lg text-label-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
                type="button"
              >
                {tab.label}{' '}
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
                    isActive ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid: Tasks (Col 8) + Sidebar Quick Entry (Col 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
        {/* Main Task Presentation (xl:col-span-8) */}
        <div className="xl:col-span-8 flex flex-col gap-space-md">
          {/* List View */}
          {viewMode === 'list' && (
            <div className="flex flex-col gap-space-sm">
              {filteredTasks.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center shadow-sm">
                  <span className="material-symbols-outlined text-4xl text-outline mb-2">assignment_late</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">No tasks matched your filter</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Try adjusting your search query, priority, or category pills.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubject('all');
                      setSelectedStatus('all');
                      setSelectedPriority('all');
                    }}
                    className="mt-4 px-space-md py-1.5 rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const isCompleted = task.status === 'completed';
                  return (
                    <div
                      key={task.id}
                      className={`group relative bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-space-md ${
                        isCompleted ? 'opacity-85' : ''
                      }`}
                    >
                      {/* Left: Checkbox & Metadata */}
                      <div className="flex items-start gap-space-md min-w-0">
                        <button
                          onClick={() => toggleTaskComplete(task.id)}
                          className={`mt-1 w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                            isCompleted
                              ? 'bg-tertiary text-on-tertiary'
                              : 'bg-surface-container hover:bg-primary/20 text-transparent hover:text-primary'
                          }`}
                          title={isCompleted ? 'Mark pending' : 'Mark complete'}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">check</span>
                        </button>

                        <div className="min-w-0">
                          {/* Badges */}
                          <div className="flex flex-wrap items-center gap-space-xs mb-1">
                            <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                              {task.course}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded-full font-semibold ${
                                task.priority === 'high'
                                  ? 'bg-error-container text-on-error-container'
                                  : task.priority === 'medium'
                                  ? 'bg-secondary-fixed-dim text-on-secondary-fixed-variant'
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  task.priority === 'high'
                                    ? 'bg-error'
                                    : task.priority === 'medium'
                                    ? 'bg-secondary'
                                    : 'bg-outline-variant'
                                }`}
                              ></span>
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                            </span>

                            <span
                              className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full ${
                                isCompleted
                                  ? 'bg-tertiary-fixed text-on-tertiary-fixed font-semibold'
                                  : task.status === 'inprogress'
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              {isCompleted ? '✓ Completed' : task.status === 'inprogress' ? 'In Progress' : 'Pending'}
                            </span>
                          </div>

                          {/* Title */}
                          <h3
                            className={`font-title-md text-title-md text-on-surface truncate group-hover:text-primary transition-colors font-semibold ${
                              isCompleted ? 'line-through text-on-surface-variant' : ''
                            }`}
                          >
                            {task.title}
                          </h3>

                          {/* Extra info */}
                          <div className="flex items-center gap-space-md mt-1 text-on-surface-variant font-body-sm text-body-sm flex-wrap">
                            <span className={`flex items-center gap-1 ${task.dueDate.includes('Tomorrow') ? 'text-error font-medium' : ''}`}>
                              <span className="material-symbols-outlined text-base">
                                {isCompleted ? 'event_available' : 'event'}
                              </span>
                              <span>Due {task.dueDate}</span>
                            </span>

                            {task.pair && (
                              <span className="hidden md:flex items-center gap-1">
                                <span className="material-symbols-outlined text-base">group</span>
                                <span>Pair: {task.pair}</span>
                              </span>
                            )}

                            {task.assets && (
                              <span className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-base">attach_file</span>
                                <span>{task.assets} assets</span>
                              </span>
                            )}

                            {task.grade && (
                              <span className="flex items-center gap-1 text-tertiary font-medium">
                                <span className="material-symbols-outlined text-base">grade</span>
                                <span>{task.grade}</span>
                              </span>
                            )}

                            {task.assignedByName && (
                              <span className="flex items-center gap-1 text-primary font-medium">
                                <span className="material-symbols-outlined text-base">school</span>
                                <span>Assigned by {task.assignedByName}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Progress & Action Buttons */}
                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-space-xs flex-shrink-0">
                        <div className="w-36 text-right">
                          <div className="flex justify-between items-center text-xs font-label-sm text-on-surface-variant mb-1">
                            <span>Progress</span>
                            <span className={`font-semibold ${isCompleted ? 'text-tertiary' : 'text-primary'}`}>
                              {task.progress}%
                            </span>
                          </div>
                          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isCompleted ? 'bg-tertiary' : 'bg-primary'
                              }`}
                              style={{ width: `${task.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                            title="Edit task"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-lg">edit_note</span>
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-colors"
                            title="Delete task"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                          <button
                            onClick={() => {
                              const nextStatus =
                                task.status === 'pending'
                                  ? 'inprogress'
                                  : task.status === 'inprogress'
                                  ? 'completed'
                                  : 'pending';
                              setTaskStatus(task.id, nextStatus);
                            }}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-xs font-semibold"
                            title="Advance status"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-lg">swap_horiz</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Kanban Board View */}
          {viewMode === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {/* Column 1: Pending */}
              <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-sm rounded-xl min-h-[420px]">
                <div className="flex items-center justify-between px-space-xs py-1">
                  <span className="font-label-lg text-label-lg text-on-surface flex items-center gap-2 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-outline"></span> Pending
                  </span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                    {filteredTasks.filter(t => t.status === 'pending').length}
                  </span>
                </div>

                {filteredTasks
                  .filter(t => t.status === 'pending')
                  .map(task => (
                    <div
                      key={task.id}
                      className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-semibold">
                            {task.course}
                          </span>
                          <span className="font-label-sm text-label-sm text-error font-medium">{task.dueDate}</span>
                        </div>
                        <h4 className="font-title-md text-title-md text-on-surface mb-2 font-semibold group-hover:text-primary transition-colors">
                          {task.title}
                        </h4>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-on-surface-variant text-xs font-label-sm pt-2 border-t border-surface-container">
                          <span>{task.progress}% Done</span>
                          <span className={`font-semibold ${task.priority === 'high' ? 'text-error' : 'text-secondary'}`}>
                            {task.priority.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-container/60">
                          <button
                            onClick={() => setTaskStatus(task.id, 'inprogress')}
                            className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
                          >
                            <span>Move to In Progress</span>
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                          </button>
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1 rounded text-on-surface-variant hover:text-primary"
                          >
                            <span className="material-symbols-outlined text-sm">edit</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Column 2: In Progress */}
              <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-sm rounded-xl min-h-[420px]">
                <div className="flex items-center justify-between px-space-xs py-1">
                  <span className="font-label-lg text-label-lg text-primary flex items-center gap-2 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary"></span> In Progress
                  </span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-semibold">
                    {filteredTasks.filter(t => t.status === 'inprogress').length}
                  </span>
                </div>

                {filteredTasks
                  .filter(t => t.status === 'inprogress')
                  .map(task => (
                    <div
                      key={task.id}
                      className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                            {task.course}
                          </span>
                          <span className="font-label-sm text-label-sm text-error font-semibold">{task.dueDate}</span>
                        </div>
                        <h4 className="font-title-md text-title-md text-on-surface mb-2 font-semibold group-hover:text-primary transition-colors">
                          {task.title}
                        </h4>
                        <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mb-2">
                          <div className="bg-primary h-full" style={{ width: `${task.progress}%` }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-on-surface-variant text-xs font-label-sm pt-2 border-t border-surface-container">
                          <span>{task.progress}% Done</span>
                          <span className={`font-semibold ${task.priority === 'high' ? 'text-error' : 'text-secondary'}`}>
                            {task.priority.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-container/60">
                          <button
                            onClick={() => setTaskStatus(task.id, 'completed')}
                            className="text-xs text-tertiary font-semibold hover:underline flex items-center gap-1"
                          >
                            <span>Mark Complete</span>
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                          </button>
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1 rounded text-on-surface-variant hover:text-primary"
                          >
                            <span className="material-symbols-outlined text-sm">edit</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Column 3: Completed */}
              <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-sm rounded-xl min-h-[420px]">
                <div className="flex items-center justify-between px-space-xs py-1">
                  <span className="font-label-lg text-label-lg text-tertiary flex items-center gap-2 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary"></span> Completed
                  </span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
                    {filteredTasks.filter(t => t.status === 'completed').length}
                  </span>
                </div>

                {filteredTasks
                  .filter(t => t.status === 'completed')
                  .map(task => (
                    <div
                      key={task.id}
                      className="bg-surface-container-lowest/80 p-space-md rounded-xl shadow-sm opacity-85 group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-semibold">
                            {task.course}
                          </span>
                          <span className="font-label-sm text-label-sm text-tertiary font-semibold">{task.dueDate}</span>
                        </div>
                        <h4 className="font-title-md text-title-md text-on-surface-variant line-through mb-2 font-medium">
                          {task.title}
                        </h4>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-on-surface-variant text-xs font-label-sm pt-2 border-t border-surface-container">
                          <span className="text-tertiary font-semibold">100% Done</span>
                          <span className="text-tertiary">{task.grade || 'Submitted'}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-container/60">
                          <button
                            onClick={() => setTaskStatus(task.id, 'inprogress')}
                            className="text-xs text-on-surface-variant hover:text-primary flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">undo</span>
                            <span>Reopen</span>
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1 rounded text-on-surface-variant hover:text-error"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Pagination & Summary Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm bg-surface-container-lowest px-space-md py-space-sm rounded-xl shadow-sm mt-space-xs">
            <div className="font-body-sm text-body-sm text-on-surface-variant">
              Showing <span className="font-semibold text-on-surface">{filteredTasks.length}</span> of{' '}
              <span className="font-semibold text-on-surface">{tasks.length}</span> tasks ·{' '}
              <span className="text-tertiary font-medium">{stats.completed} completed this semester</span>
            </div>
            <div className="flex items-center gap-space-xs">
              <button
                className="p-1.5 rounded-lg bg-surface-container text-on-surface-variant hover:bg-surface-container-high transition-colors disabled:opacity-40"
                disabled
                title="Previous page"
              >
                <span className="material-symbols-outlined text-base">chevron_left</span>
              </button>
              <button className="px-space-sm py-1 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-semibold">
                1
              </button>
              <button className="px-space-sm py-1 rounded-lg hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors">
                2
              </button>
              <button className="p-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors" title="Next page">
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Column (xl:col-span-4): Quick Task Creator & Illustration */}
        <div className="xl:col-span-4 flex flex-col gap-space-lg">
          {/* Live Quick Task Creator Card */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Quick Task Entry</h3>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded">
                Editor
              </span>
            </div>

            <form onSubmit={handleQuickTaskSubmit} className="flex flex-col gap-space-md">
              {/* Title Input */}
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Task Title</label>
                <input
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all border border-transparent focus:border-primary/20"
                  type="text"
                  placeholder="Task title..."
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Description & Key Goals</label>
                <textarea
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none"
                  placeholder="Add assignment scope or criteria..."
                  rows="2"
                  value={quickDesc}
                  onChange={(e) => setQuickDesc(e.target.value)}
                />
              </div>

              {/* Course & Deadline */}
              <div className="grid grid-cols-2 gap-space-sm">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Course</label>
                  <div className="relative">
                    <select
                      className="w-full appearance-none bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 pr-8"
                      value={quickCourse}
                      onChange={(e) => setQuickCourse(e.target.value)}
                    >
                      <option value="CS 229">CS 229</option>
                      <option value="CS 106B">CS 106B</option>
                      <option value="MATH 51">MATH 51</option>
                      <option value="PSYC 1">PSYC 1</option>
                      <option value="ENGL 10">ENGL 10</option>
                      <option value="PHYS 41">PHYS 41</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-2 top-2.5 text-base pointer-events-none text-outline">
                      expand_more
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">Deadline</label>
                  <input
                    className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                    type="text"
                    value={quickDeadline}
                    onChange={(e) => setQuickDeadline(e.target.value)}
                  />
                </div>
              </div>

              {/* Priority Selector */}
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">Priority Level</label>
                <div className="flex items-center gap-space-xs">
                  {['low', 'medium', 'high'].map((p) => {
                    const isActive = quickPriority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setQuickPriority(p)}
                        className={`flex-1 py-1.5 rounded-lg font-label-md text-label-md text-center transition-colors font-medium capitalize ${
                          isActive
                            ? p === 'high'
                              ? 'bg-error text-on-error shadow-sm font-semibold'
                              : p === 'medium'
                              ? 'bg-amber-500 text-white shadow-sm font-semibold'
                              : 'bg-secondary text-white shadow-sm font-semibold'
                            : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">Current Status</label>
                <div className="flex items-center gap-space-xs">
                  {[
                    { id: 'pending', label: 'Pending' },
                    { id: 'inprogress', label: 'In Progress' },
                    { id: 'completed', label: 'Completed' },
                  ].map((s) => {
                    const isActive = quickStatus === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setQuickStatus(s.id)}
                        className={`flex-1 py-1.5 rounded-lg font-label-md text-label-md text-center transition-colors font-medium ${
                          isActive
                            ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                            : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Action */}
              <div className="pt-space-xs flex items-center gap-space-sm">
                <button
                  className="flex-1 bg-primary hover:bg-primary-container text-on-primary py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm transition-all text-center font-semibold active:scale-95"
                  type="submit"
                >
                  Save Deliverable
                </button>
                <button
                  onClick={() => {
                    setQuickTitle('');
                    setQuickDesc('');
                  }}
                  className="px-space-md py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container font-label-lg text-label-lg transition-colors"
                  type="button"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          {/* Calm Focus Graphic Illustration Preview Card */}
          <div className="bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-primary-fixed/20 rounded-xl p-space-lg shadow-sm flex flex-col items-center text-center relative overflow-hidden">
            {/* Inline SVG illustration from stitch */}
            <div className="relative w-36 h-36 mb-space-sm flex items-center justify-center">
              <svg className="w-full h-full text-primary" fill="none" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="100" fill="currentColor" fillOpacity="0.07" r="80"></circle>
                <circle cx="100" cy="100" fill="currentColor" fillOpacity="0.12" r="54"></circle>
                <rect fill="#005A3D" fillOpacity="0.3" height="8" rx="4" width="90" x="55" y="125"></rect>
                <path d="M70 125 C70 95 85 85 95 85 C95 105 85 125 70 125Z" fill="#007551"></path>
                <path d="M100 125 C100 90 120 75 130 85 C125 105 115 125 100 125Z" fill="#45DFA4"></path>
                <rect fill="#7C3AED" height="13" rx="2" width="28" x="110" y="112"></rect>
                <line stroke="#FFFFFF" strokeLinecap="round" strokeWidth="1.5" x1="114" x2="134" y1="116" y2="116"></line>
                <line stroke="#FFFFFF" strokeLinecap="round" strokeWidth="1.5" x1="114" x2="128" y1="120" y2="120"></line>
                <circle cx="145" cy="55" fill="#5BB8FE" r="4"></circle>
                <circle cx="55" cy="65" fill="#68FCBF" r="3"></circle>
                <circle cx="100" cy="40" fill="#7C3AED" r="2.5"></circle>
              </svg>
            </div>

            <h4 className="font-headline-sm text-headline-sm text-on-surface mb-1 font-semibold">Clear Skies Ahead</h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs mb-space-md">
              Relax, recharge, or review upcoming readings to maintain your study momentum!
            </p>

            <div className="flex items-center gap-space-xs">
              <button
                onClick={openCreateModal}
                className="flex items-center gap-1.5 bg-primary hover:bg-primary-container text-on-primary px-space-md py-space-xs rounded-lg font-label-md text-label-md transition-all shadow-sm font-semibold"
                type="button"
              >
                <span className="material-symbols-outlined text-base">add</span>
                <span>+ Create Task</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
