import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function TeacherDashboard() {
  const { user } = useAuth();

  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalTasks: 0,
    totalCompleted: 0,
    totalInProgress: 0,
    totalPending: 0,
    overallCompletionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected student inspection state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [selectedStudentTasks, setSelectedStudentTasks] = useState([]);
  const [loadingStudentTasks, setLoadingStudentTasks] = useState(false);

  // Assign task form state
  const [assignForm, setAssignForm] = useState({
    studentId: '',
    title: '',
    course: 'CS 106B',
    dueDate: 'Dec 05, 2026 · 11:59 PM',
    priority: 'medium',
    description: '',
  });
  const [isAssigning, setIsAssigning] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  const loadStudentTasks = useCallback(async (studentId) => {
    if (!studentId) return;
    setLoadingStudentTasks(true);
    try {
      const data = await apiRequest(`/teacher/students/${studentId}/tasks`);
      setSelectedStudentDetail(data.student);
      setSelectedStudentTasks(data.tasks || []);
    } catch (err) {
      setError(err.message || 'Failed to load student tasks.');
    } finally {
      setLoadingStudentTasks(false);
    }
  }, []);

  const fetchRoster = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/teacher/students');
      const list = data.students || [];
      setStudents(list);
      if (data.summary) {
        setSummary(data.summary);
      }

      if (list.length > 0) {
        const defaultId =
          selectedStudentId && list.some((s) => s.id === selectedStudentId)
            ? selectedStudentId
            : list[0].id;
        setSelectedStudentId(defaultId);
        setAssignForm((prev) => ({
          ...prev,
          studentId:
            prev.studentId && list.some((s) => s.id === prev.studentId)
              ? prev.studentId
              : defaultId,
        }));
        loadStudentTasks(defaultId);
      }
    } catch (err) {
      setError(err.message || 'Failed to load student roster.');
    } finally {
      setLoading(false);
    }
  }, [loadStudentTasks, selectedStudentId]);

  useEffect(() => {
    fetchRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectStudent = (studentId) => {
    setSelectedStudentId(studentId);
    setAssignForm((prev) => ({ ...prev, studentId }));
    loadStudentTasks(studentId);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!assignForm.studentId || !assignForm.title.trim()) {
      setError('Please choose a student and enter a task title.');
      return;
    }

    try {
      setIsAssigning(true);
      const subject = assignForm.course ? assignForm.course.split(' ')[0] : 'General';
      const data = await apiRequest('/teacher/tasks', {
        method: 'POST',
        body: JSON.stringify({
          studentId: assignForm.studentId,
          title: assignForm.title.trim(),
          course: assignForm.course,
          subject,
          dueDate: assignForm.dueDate,
          priority: assignForm.priority,
          description: assignForm.description,
        }),
      });

      triggerToast(data.message || 'Task assigned to student!');
      setAssignForm((prev) => ({
        ...prev,
        title: '',
        description: '',
      }));

      await fetchRoster();
      if (assignForm.studentId === selectedStudentId) {
        await loadStudentTasks(assignForm.studentId);
      } else {
        handleSelectStudent(assignForm.studentId);
      }
    } catch (err) {
      setError(err.message || 'Failed to assign task.');
    } finally {
      setIsAssigning(false);
    }
  };

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const q = searchQuery.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.studentId && s.studentId.toLowerCase().includes(q)) ||
        (s.major && s.major.toLowerCase().includes(q))
    );
  }, [students, searchQuery]);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Instructor';

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-fixed/60 via-surface-container-low to-secondary-fixed/40 p-space-lg shadow-sm">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-40 -bottom-16 w-48 h-48 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div className="space-y-space-xs">
            <div className="inline-flex items-center gap-space-xs px-space-sm py-0.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-sm text-primary">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              <span className="font-label-sm text-label-sm font-semibold tracking-wide uppercase">
                Teacher Academic Portal
              </span>
            </div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-headline-lg text-on-surface font-bold">
              Welcome, {firstName}
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
              Monitor <span className="font-semibold text-primary">{summary.totalStudents} registered students</span>, track deliverable progress, and assign new coursework.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-xs">
            <button
              onClick={() => {
                const input = document.getElementById('assign-task-title');
                if (input) input.focus();
              }}
              className="group flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container transition-all hover:scale-[1.02] active:scale-[0.98]"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">assignment_add</span>
              <span>Assign Task</span>
            </button>

            <button
              onClick={fetchRoster}
              className="flex items-center gap-space-xs px-space-sm py-space-sm rounded-xl bg-surface-container-lowest/80 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-lowest transition-colors shadow-sm"
              type="button"
            >
              <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin text-primary' : ''}`}>
                sync
              </span>
              <span className="font-label-md text-label-md">Refresh Roster</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-space-md rounded-xl bg-error-container text-on-error-container font-label-md text-label-md font-semibold">
          {error}
        </div>
      )}

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-primary-fixed/50 text-primary">
              <span className="material-symbols-outlined text-xl">groups</span>
            </div>
            <span className="px-space-xs py-0.5 rounded-full bg-primary-fixed/40 font-label-sm text-label-sm text-on-primary-fixed-variant font-semibold">
              Active Cohort
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">
              {summary.totalStudents}
            </p>
            <p className="font-title-md text-body-md font-medium text-on-surface-variant mt-1">
              Registered Students
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-secondary-fixed/60 text-secondary">
              <span className="material-symbols-outlined text-xl">assignment</span>
            </div>
            <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed/40 font-label-sm text-label-sm text-secondary font-semibold">
              Tracked
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">
              {summary.totalTasks}
            </p>
            <p className="font-title-md text-body-md font-medium text-on-surface-variant mt-1">
              Total Student Tasks
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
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
                />
                <path
                  className="text-tertiary stroke-current"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeDasharray={`${summary.overallCompletionRate}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <span className="absolute font-label-sm text-label-sm text-tertiary font-bold text-[10px]">
                {summary.overallCompletionRate}%
              </span>
            </div>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">
              {summary.totalCompleted}
            </p>
            <p className="font-title-md text-body-md font-medium text-on-surface-variant mt-1">
              Completed Tasks
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
          <div className="flex items-start justify-between">
            <div className="p-space-sm rounded-xl bg-amber-100 text-amber-700">
              <span className="material-symbols-outlined text-xl">pending_actions</span>
            </div>
            <span className="px-space-xs py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant font-semibold">
              In Progress & Pending
            </span>
          </div>
          <div className="mt-space-md">
            <p className="font-display-lg text-headline-lg font-bold text-on-surface tracking-tight">
              {summary.totalInProgress + summary.totalPending}
            </p>
            <p className="font-title-md text-body-md font-medium text-on-surface-variant mt-1">
              Active Deliverables
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Roster + Task Monitor (Col 7) | Assign Task Panel (Col 5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
        {/* Left: Registered Students & Task Progress Inspector */}
        <div className="xl:col-span-7 flex flex-col gap-space-lg">
          {/* Student Roster Card */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Registered Students & Progress
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Select a student to inspect task progress or assign coursework
                </p>
              </div>
              <div className="flex items-center bg-surface-container-low px-space-sm py-1.5 rounded-lg w-full sm:w-60">
                <span className="material-symbols-outlined text-outline text-lg mr-1.5">search</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter students..."
                  className="bg-transparent w-full font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-space-xl text-center text-on-surface-variant font-body-sm">
                Loading registered students...
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-space-xl text-center text-on-surface-variant font-body-sm">
                No registered students found.
              </div>
            ) : (
              <div className="flex flex-col gap-space-sm">
                {filteredStudents.map((student) => {
                  const isSelected = selectedStudentId === student.id;
                  const p = student.progressSummary || {};
                  return (
                    <div
                      key={student.id}
                      onClick={() => handleSelectStudent(student.id)}
                      className={`cursor-pointer rounded-xl p-space-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-space-md ${
                        isSelected
                          ? 'bg-primary-fixed/25 border-2 border-primary/50 shadow-sm'
                          : 'bg-surface-container-low/70 hover:bg-surface-container border-2 border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-space-sm min-w-0">
                        <img
                          src={student.avatar || '/default-avatar.svg'}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/default-avatar.svg';
                          }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-space-xs flex-wrap">
                            <h3 className="font-title-md text-title-md text-on-surface font-semibold truncate">
                              {student.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-mono">
                              {student.studentId}
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            {student.email} · {student.major}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                            <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-semibold">
                              {p.completedTasks || 0} Completed
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-secondary font-semibold">
                              {p.inProgressTasks || 0} In Progress
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-medium">
                              {p.pendingTasks || 0} Pending
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="w-full sm:w-40 flex-shrink-0">
                        <div className="flex items-center justify-between text-xs font-label-sm mb-1">
                          <span className="text-on-surface-variant">Completion</span>
                          <span className="font-bold text-primary">{p.completionRate || 0}%</span>
                        </div>
                        <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full transition-all duration-500"
                            style={{ width: `${p.completionRate || 0}%` }}
                          ></div>
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-1 text-right">
                          {p.totalTasks || 0} total tasks
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Student Task Breakdown */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
            <div className="flex items-center justify-between mb-space-md">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  {selectedStudentDetail ? `${selectedStudentDetail.name}'s Tasks` : 'Student Task Details'}
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Live deliverable progress, deadlines, and priorities
                </p>
              </div>
              {selectedStudentDetail && (
                <span className="px-space-sm py-1 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-semibold">
                  {selectedStudentTasks.length} tasks
                </span>
              )}
            </div>

            {loadingStudentTasks ? (
              <div className="py-space-lg text-center text-on-surface-variant font-body-sm">
                Loading tasks...
              </div>
            ) : selectedStudentTasks.length === 0 ? (
              <div className="py-space-lg text-center text-on-surface-variant font-body-sm bg-surface-container-low/50 rounded-xl">
                This student has no tasks yet. Assign one using the panel on the right.
              </div>
            ) : (
              <div className="flex flex-col gap-space-sm">
                {selectedStudentTasks.map((task) => {
                  const isCompleted = task.status === 'completed';
                  return (
                    <div
                      key={task.id}
                      className="p-space-md rounded-xl bg-surface-container-low/70 flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                            {task.course || task.subject}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                              task.priority === 'high'
                                ? 'bg-error-container text-on-error-container'
                                : task.priority === 'medium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            {task.priority.toUpperCase()}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                              isCompleted
                                ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                                : task.status === 'inprogress'
                                ? 'bg-primary-fixed text-primary'
                                : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            {isCompleted ? 'Completed' : task.status === 'inprogress' ? 'In Progress' : 'Pending'}
                          </span>
                          {task.assignedByName && (
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-semibold">
                              Assigned by {task.assignedByName}
                            </span>
                          )}
                        </div>
                        <h4 className={`font-title-md text-title-md font-semibold text-on-surface ${isCompleted ? 'line-through opacity-75' : ''}`}>
                          {task.title}
                        </h4>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Due {task.dueDate}
                          {task.description ? ` · ${task.description}` : ''}
                        </p>
                      </div>

                      <div className="w-full sm:w-32 flex-shrink-0">
                        <div className="flex justify-between text-xs font-label-sm mb-1">
                          <span className="text-on-surface-variant">Progress</span>
                          <span className={`font-bold ${isCompleted ? 'text-tertiary' : 'text-primary'}`}>
                            {task.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isCompleted ? 'bg-tertiary' : 'bg-primary'}`}
                            style={{ width: `${task.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Assign Task to Student Card */}
        <div className="xl:col-span-5 flex flex-col gap-space-lg">
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Assign Task to Student
                </h3>
              </div>
              <span className="font-label-sm text-label-sm text-primary bg-primary-fixed/50 px-2 py-0.5 rounded font-semibold">
                Instructor Action
              </span>
            </div>

            <form onSubmit={handleAssignSubmit} className="flex flex-col gap-space-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                  Select Student
                </label>
                <select
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                  value={assignForm.studentId}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  required
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold" htmlFor="assign-task-title">
                  Task Title <span className="text-error">*</span>
                </label>
                <input
                  id="assign-task-title"
                  type="text"
                  required
                  placeholder="e.g., Week 7 Graph Traversal Assignment"
                  value={assignForm.title}
                  onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                  Instructions & Description
                </label>
                <textarea
                  rows="3"
                  placeholder="Outline syllabus requirements, deliverables, or grading criteria..."
                  value={assignForm.description}
                  onChange={(e) => setAssignForm({ ...assignForm, description: e.target.value })}
                  className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                    Course / Subject
                  </label>
                  <select
                    value={assignForm.course}
                    onChange={(e) => setAssignForm({ ...assignForm, course: e.target.value })}
                    className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="CS 106B">CS 106B</option>
                    <option value="CS 229">CS 229</option>
                    <option value="MATH 51">MATH 51</option>
                    <option value="PSYC 1">PSYC 1</option>
                    <option value="ENGL 10">ENGL 10</option>
                    <option value="PHYS 41">PHYS 41</option>
                  </select>
                </div>

                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-1 font-semibold">
                    Due Date
                  </label>
                  <input
                    type="text"
                    value={assignForm.dueDate}
                    onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
                    placeholder="e.g., Dec 05, 2026 · 11:59 PM"
                    className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-space-md py-space-sm rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1.5 font-semibold">
                  Priority Level
                </label>
                <div className="grid grid-cols-3 gap-space-xs">
                  {['low', 'medium', 'high'].map((p) => {
                    const isActive = assignForm.priority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setAssignForm({ ...assignForm, priority: p })}
                        className={`py-1.5 rounded-lg font-label-md text-label-md text-center transition-colors font-medium capitalize ${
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

              <button
                type="submit"
                disabled={isAssigning || students.length === 0}
                className="w-full mt-space-xs bg-primary hover:bg-primary-container text-on-primary py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm transition-all font-semibold active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAssigning ? 'Assigning Task...' : 'Assign Task to Student'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <div
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-space-sm bg-inverse-surface text-inverse-on-surface px-space-lg py-space-sm rounded-xl shadow-[0_20px_25px_-5px_rgba(15,23,42,0.2)] transition-all duration-300 ${
          showToast ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-3'
        }`}
      >
        <span className="material-symbols-outlined text-tertiary-fixed">check_circle</span>
        <span className="font-body-md text-body-md font-medium">{toastMessage}</span>
      </div>
    </div>
  );
}
