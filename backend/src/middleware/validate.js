import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_STATUSES = ['pending', 'inprogress', 'completed'];

export function validateObjectId(req, _res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid ID format.', 400));
  }
  next();
}

export function validateTeacherAssignTask(req, _res, next) {
  const errors = [];
  const { studentId, title, subject, course, dueDate, priority } = req.body;

  if (!studentId || !mongoose.Types.ObjectId.isValid(String(studentId))) {
    errors.push('A valid studentId is required.');
  }
  if (!title || typeof title !== 'string' || !title.trim()) {
    errors.push('Task title is required.');
  }
  const resolvedSubject = (subject ?? (typeof course === 'string' ? course.split(' ')[0] : '')).trim();
  if (!resolvedSubject) {
    errors.push('Subject or course is required.');
  }
  if (dueDate !== undefined && (typeof dueDate !== 'string' || !dueDate.trim())) {
    errors.push('Due date must be a non-empty string.');
  }
  if (priority !== undefined && !VALID_PRIORITIES.includes(String(priority).toLowerCase())) {
    errors.push('Priority must be one of: low, medium, high.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}

export function validateRegister(req, _res, next) {
  const errors = [];
  const { name, fullName, email, password } = req.body;
  const resolvedName = (name ?? fullName ?? '').toString().trim();

  if (!resolvedName || resolvedName.length < 2) {
    errors.push('Full name must be at least 2 characters long.');
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}

export function validateLogin(req, _res, next) {
  const errors = [];
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}

export function validateTaskCreate(req, _res, next) {
  const errors = [];
  const { title, subject, course, dueDate, priority, status, progress } = req.body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    errors.push('Task title is required.');
  }

  const resolvedSubject = (subject ?? (typeof course === 'string' ? course.split(' ')[0] : '')).trim();
  if (!resolvedSubject) {
    errors.push('Subject or course is required.');
  }

  if (dueDate !== undefined && (typeof dueDate !== 'string' || !dueDate.trim())) {
    errors.push('Due date must be a non-empty string.');
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(String(priority).toLowerCase())) {
    errors.push('Priority must be one of: low, medium, high.');
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toLowerCase())) {
    errors.push('Status must be one of: pending, inprogress, completed.');
  }

  if (progress !== undefined) {
    const num = Number(progress);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      errors.push('Progress must be a number between 0 and 100.');
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}

export function validateTaskUpdate(req, _res, next) {
  const errors = [];
  const { title, subject, course, dueDate, priority, status, progress } = req.body;

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    errors.push('Task title cannot be empty.');
  }
  if (subject !== undefined && (typeof subject !== 'string' || !subject.trim())) {
    errors.push('Subject cannot be empty.');
  }
  if (course !== undefined && typeof course !== 'string') {
    errors.push('Course must be a string.');
  }
  if (dueDate !== undefined && (typeof dueDate !== 'string' || !dueDate.trim())) {
    errors.push('Due date cannot be empty.');
  }
  if (priority !== undefined && !VALID_PRIORITIES.includes(String(priority).toLowerCase())) {
    errors.push('Priority must be one of: low, medium, high.');
  }
  if (status !== undefined && !VALID_STATUSES.includes(String(status).toLowerCase())) {
    errors.push('Status must be one of: pending, inprogress, completed.');
  }
  if (progress !== undefined) {
    const num = Number(progress);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      errors.push('Progress must be a number between 0 and 100.');
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}

export function validateTaskStatus(req, _res, next) {
  const { status, progress } = req.body;
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toLowerCase())) {
    errors.push('Status is required and must be one of: pending, inprogress, completed.');
  }
  if (progress !== undefined) {
    const num = Number(progress);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      errors.push('Progress must be a number between 0 and 100.');
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, errors));
  }
  next();
}
