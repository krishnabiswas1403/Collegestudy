import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/api';

const TaskContext = createContext();

export function TaskProvider({ children }) {
  const { isAuthenticated, isStudent } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [taskError, setTaskError] = useState('');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated || !isStudent) {
      setTasks([]);
      return;
    }
    setLoadingTasks(true);
    setTaskError('');
    try {
      const data = await apiRequest('/tasks');
      setTasks(data.tasks || []);
    } catch (error) {
      setTaskError(error.message || 'Failed to load tasks.');
    } finally {
      setLoadingTasks(false);
    }
  }, [isAuthenticated, isStudent]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Add Task
  const addTask = async (taskData) => {
    const payload = {
      title: taskData.title || 'Untitled Deliverable',
      course: taskData.course || 'CS 106B',
      subject: taskData.subject || (taskData.course ? taskData.course.split(' ')[0] : 'CS'),
      dueDate: taskData.dueDate || 'Next Week',
      dueDateTime: taskData.dueDateTime || undefined,
      priority: taskData.priority || 'medium',
      status: taskData.status || 'pending',
      progress: taskData.status === 'completed' ? 100 : (parseInt(taskData.progress, 10) || 0),
      description: taskData.description || '',
    };

    const data = await apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    setTasks((prev) => [data.task, ...prev]);
    return data.task;
  };

  // Update Task
  const updateTask = async (id, updatedFields) => {
    const data = await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updatedFields),
    });

    setTasks((prev) => prev.map((task) => (task.id === id ? data.task : task)));
    return data.task;
  };

  // Delete Task
  const deleteTask = async (id) => {
    await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  // Toggle Complete checkbox
  const toggleTaskComplete = async (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const isCompleted = target.status === 'completed';
    const nextStatus = isCompleted ? 'inprogress' : 'completed';
    const nextProgress = isCompleted ? 50 : 100;

    const data = await apiRequest(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus, progress: nextProgress }),
    });

    setTasks((prev) => prev.map((task) => (task.id === id ? data.task : task)));
    return data.task;
  };

  // Set specific status
  const setTaskStatus = async (id, newStatus) => {
    const nextProgress = newStatus === 'completed' ? 100 : (newStatus === 'pending' ? 0 : 50);
    const data = await apiRequest(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus, progress: nextProgress }),
    });

    setTasks((prev) => prev.map((task) => (task.id === id ? data.task : task)));
    return data.task;
  };

  // Modal actions
  const openCreateModal = () => {
    setSelectedTask(null);
    setModalMode('create');
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setModalMode('edit');
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setIsTaskModalOpen(false);
    setSelectedTask(null);
  };

  // Calculated statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'inprogress').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    const highUrgency = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      inProgress,
      pending,
      highUrgency,
      completionRate,
      hoursTracked: '34.7',
      streakDays: 12,
    };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        loadingTasks,
        taskError,
        fetchTasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        setTaskStatus,
        isTaskModalOpen,
        modalMode,
        selectedTask,
        openCreateModal,
        openEditModal,
        closeTaskModal,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
