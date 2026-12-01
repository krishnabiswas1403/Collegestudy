import Task from '../models/Task.js';
import { AppError } from '../utils/AppError.js';

function computeProgress(status, explicitProgress) {
  if (status === 'completed') return 100;
  if (explicitProgress !== undefined && explicitProgress !== null && explicitProgress !== '') {
    return Number(explicitProgress);
  }
  if (status === 'inprogress') return 50;
  return 0;
}

export async function getTasks(req, res, next) {
  try {
    const filter = { userId: req.userId };

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status).toLowerCase();
    }
    if (req.query.priority && req.query.priority !== 'all') {
      filter.priority = String(req.query.priority).toLowerCase();
    }
    if (req.query.subject && req.query.subject !== 'all') {
      filter.subject = new RegExp(`^${String(req.query.subject).trim()}$`, 'i');
    }
    if (req.query.search) {
      const regex = new RegExp(String(req.query.search).trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { subject: regex }, { course: regex }];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found.', 404));
    }

    if (task.userId.toString() !== req.userId.toString()) {
      return next(new AppError('You do not have permission to access this task.', 403));
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const {
      title,
      description = '',
      subject,
      course = '',
      dueDate,
      dueDateTime,
      priority = 'medium',
      status = 'pending',
      progress,
      timeLeft,
      pair,
      assets,
      grade,
    } = req.body;

    const normalizedStatus = String(status).toLowerCase();
    const resolvedCourse = course.trim();
    const resolvedSubject = (subject || (resolvedCourse ? resolvedCourse.split(' ')[0] : 'General')).trim();
    const resolvedDueDate = (dueDate && dueDate.trim()) || 'No due date';

    let parsedDateTime = null;
    if (dueDateTime) {
      const d = new Date(dueDateTime);
      if (!Number.isNaN(d.getTime())) {
        parsedDateTime = d;
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      subject: resolvedSubject,
      course: resolvedCourse || resolvedSubject,
      dueDate: resolvedDueDate,
      dueDateTime: parsedDateTime,
      priority: String(priority).toLowerCase(),
      status: normalizedStatus,
      progress: computeProgress(normalizedStatus, progress),
      ...(timeLeft && { timeLeft }),
      ...(pair && { pair }),
      ...(assets !== undefined && { assets }),
      ...(grade && { grade }),
      userId: req.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found.', 404));
    }

    if (task.userId.toString() !== req.userId.toString()) {
      return next(new AppError('You do not have permission to modify this task.', 403));
    }

    const {
      title,
      description,
      subject,
      course,
      dueDate,
      dueDateTime,
      priority,
      status,
      progress,
      timeLeft,
      pair,
      assets,
      grade,
    } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (course !== undefined) {
      task.course = course.trim();
      if (subject === undefined && task.course) {
        task.subject = task.course.split(' ')[0];
      }
    }
    if (subject !== undefined) task.subject = subject.trim();
    if (dueDate !== undefined) task.dueDate = dueDate.trim();
    if (dueDateTime !== undefined) {
      const d = new Date(dueDateTime);
      task.dueDateTime = Number.isNaN(d.getTime()) ? null : d;
    }
    if (priority !== undefined) task.priority = String(priority).toLowerCase();
    if (timeLeft !== undefined) task.timeLeft = timeLeft;
    if (pair !== undefined) task.pair = pair;
    if (assets !== undefined) task.assets = assets;
    if (grade !== undefined) task.grade = grade;

    if (status !== undefined) {
      const prevStatus = task.status;
      const nextStatus = String(status).toLowerCase();
      task.status = nextStatus;

      if (nextStatus === 'completed') {
        task.progress = 100;
      } else if (progress !== undefined) {
        task.progress = Number(progress);
      } else if (prevStatus === 'completed' && task.progress === 100) {
        task.progress = nextStatus === 'pending' ? 0 : 50;
      }
    } else if (progress !== undefined) {
      task.progress = Number(progress);
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found.', 404));
    }

    if (task.userId.toString() !== req.userId.toString()) {
      return next(new AppError('You do not have permission to update this task.', 403));
    }

    const nextStatus = String(req.body.status).toLowerCase();
    task.status = nextStatus;
    task.progress = computeProgress(nextStatus, req.body.progress);

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task status updated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return next(new AppError('Task not found.', 404));
    }

    if (task.userId.toString() !== req.userId.toString()) {
      return next(new AppError('You do not have permission to delete this task.', 403));
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      deletedId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
}
