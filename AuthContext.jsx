import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  apiRequest,
  getStoredToken,
  setStoredToken,
  clearStoredToken,
} from '../services/api';

const AuthContext = createContext();

const DEFAULT_USER_META = {
  university: 'Stanford University',
  degree: 'Undergraduate Student',
  classYear: 'Class of 2026',
  gradDate: 'spring-2026',
  location: 'Palo Alto, CA',
  timezone: 'Pacific Time (UTC-7)',
  bio: 'Focused on staying ahead of assignment deadlines this term.',
  gpa: '3.84',
  completedMilestones: 0,
  onTimeRate: '100%',
  currentStreak: 1,
  personalBestStreak: 1,
  avatar: '/default-avatar.svg',
  notifications: {
    email: true,
    push: true,
    digest: true,
  },
  courses: [
    { code: 'CS 106B', name: 'Programming Abstractions', professor: 'Prof. Julie Zelenski', room: 'Gates Hall B01', units: 5, color: 'bg-primary-fixed text-primary', tag: 'CS' },
    { code: 'MATH 51', name: 'Linear Alg & Multivariable', professor: 'Prof. Brian Conrad', room: 'Sloan Hall 380', units: 5, color: 'bg-secondary-fixed text-secondary', tag: 'MATH' },
    { code: 'PSYC 1', name: 'Intro to Cognitive Psychology', professor: 'Prof. James Gross', room: 'Memorial Auditorium', units: 3, color: 'bg-tertiary-fixed text-on-tertiary-fixed-variant', tag: 'PSYC' },
    { code: 'ENGL 10', name: 'Technical Writing & Ethics', professor: 'Prof. Sarah Mesle', room: 'Margaret Jacks 200', units: 3, color: 'bg-surface-container-highest text-on-surface', tag: 'ENGL' },
  ],
  connectedAccounts: [
    { id: 'canvas', name: 'Canvas LMS', status: 'Connected', sub: 'Last synced 12m ago', isLinked: true, icon: 'hub', color: 'bg-error-container text-error' },
    { id: 'gcal', name: 'Google Calendar', status: 'Connected', sub: 'University G-Suite', isLinked: true, icon: 'event_available', color: 'bg-secondary-fixed text-secondary' },
    { id: 'notion', name: 'Notion Workspace', status: 'Not linked', sub: 'Sync study notes', isLinked: false, icon: 'edit_note', color: 'bg-surface-container-highest text-on-surface' },
  ],
};

export function getDashboardPath(role) {
  return String(role || '').toUpperCase() === 'TEACHER' ? '/teacher' : '/dashboard';
}

function normalizeStudent(student) {
  if (!student) return null;
  let resolvedAvatar = student.avatar || DEFAULT_USER_META.avatar;
  if (!student.avatar || student.avatar === '/default-avatar.svg') {
    if (student.email === 'krishna@example.com') {
      resolvedAvatar = '/avatar-krishna.jpg';
    } else if (student.email === 'mohamad@example.com') {
      resolvedAvatar = '/avatar-mohamad.jpg';
    }
  }
  return {
    ...DEFAULT_USER_META,
    ...student,
    avatar: resolvedAvatar,
    role: String(student.role || 'STUDENT').toUpperCase(),
    notifications: {
      ...DEFAULT_USER_META.notifications,
      ...(student.notifications || {}),
    },
    courses: student.courses?.length ? student.courses : DEFAULT_USER_META.courses,
    connectedAccounts: student.connectedAccounts?.length
      ? student.connectedAccounts
      : DEFAULT_USER_META.connectedAccounts,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsAuthenticated(false);
      setAuthLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/auth/me');
      setUser(normalizeStudent(data.student));
      setIsAuthenticated(true);
    } catch {
      clearStoredToken();
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setIsAuthenticated(false);
    };
    window.addEventListener('studyflow:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('studyflow:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(data.token);
    const normalized = normalizeStudent(data.student);
    setUser(normalized);
    setIsAuthenticated(true);
    return normalized;
  };

  const register = async (userData) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: userData.fullName || userData.name,
        email: userData.email,
        password: userData.password,
        major: userData.major,
      }),
    });
    setStoredToken(data.token);
    const normalized = normalizeStudent(data.student);
    setUser(normalized);
    setIsAuthenticated(true);
    return normalized;
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (updatedFields) => {
    const data = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updatedFields),
    });
    const normalized = normalizeStudent(data.student);
    setUser(normalized);
    return normalized;
  };

  const toggleNotification = async (key) => {
    if (!user) return;
    const nextNotifications = {
      ...user.notifications,
      [key]: !user.notifications[key],
    };
    setUser((prev) => ({
      ...prev,
      notifications: nextNotifications,
    }));
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ notifications: nextNotifications }),
      });
      setUser(normalizeStudent(data.student));
    } catch (error) {
      setUser((prev) => ({
        ...prev,
        notifications: user.notifications,
      }));
      throw error;
    }
  };

  const role = user?.role || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isStudent: role === 'STUDENT',
        isTeacher: role === 'TEACHER',
        isAuthenticated,
        authLoading,
        getDashboardPath,
        login,
        register,
        logout,
        updateProfile,
        toggleNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
