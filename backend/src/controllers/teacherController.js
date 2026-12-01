import Student from '../models/Student.js';
import Task from '../models/Task.js';
import { AppError } from '../utils/AppError.js';

const STUDENT_FILTER = {
  $or: [{ role: 'STUDENT' }, { role: { $exists: false } }],
};

export async function getRegisteredStudents(_req, res, next) {
  try {
    const students = await Student.find(STUDENT_FILTER).sort({ createdAt: -1 });
    const studentIds = students.map((s) => s._id);

    const tasks = await Task.find({ userId: { $in: studentIds } }).sort({ createdAt: -1 });

    const tasksByStudent = new Map();
    for (const task of tasks) {
      const key = task.userId.toString();
      if (!tasksByStudent.has(key)) {
        tasksByStudent.set(key, []);
      }
      tasksByStudent.get(key).push(task);
    }

    let totalTasks = 0;
    let totalCompleted = 0;
    let totalInProgress = 0;
    let totalPending = 0;

    const enrichedStudents = students.map((student) => {
      const sJson = student.toJSON();
      const sTasks = tasksByStudent.get(sJson.id) || [];
      const total = sTasks.length;
      const completed = sTasks.filter((t) => t.status === 'completed').length;
      const inProgress = sTasks.filter((t) => t.status === 'inprogress').length;
      const pending = sTasks.filter((t) => t.status === 'pending').length;
      const highUrgency = sTasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;
      const avgProgress =
        total > 0 ? Math.round(sTasks.reduce((sum, t) => sum + (Number(t.progress) || 0), 0) / total) : 0;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

      totalTasks += total;
      totalCompleted += completed;
      totalInProgress += inProgress;
      totalPending += pending;

      return {
        ...sJson,
        role: sJson.role || 'STUDENT',
        progressSummary: {
          totalTasks: total,
          completedTasks: completed,
          inProgressTasks: inProgress,
          pendingTasks: pending,
          highUrgencyTasks: highUrgency,
          completionRate,
          avgProgress,
        },
        recentTasks: sTasks.slice(0, 3),
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedStudents.length,
      summary: {
        totalStudents: enrichedStudents.length,
        totalTasks,
        totalCompleted,
        totalInProgress,
        totalPending,
        overallCompletionRate: totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0,
      },
      students: enrichedStudents,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStudentTasksByTeacher(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student || (student.role && student.role !== 'STUDENT')) {
      return next(new AppError('Student not found.', 404));
    }

    const tasks = await Task.find({ userId: student._id }).sort({ createdAt: -1 });
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'inprogress').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;

    res.status(200).json({
      success: true,
      student: student.toJSON(),
      progressSummary: {
        totalTasks: total,
        completedTasks: completed,
        inProgressTasks: inProgress,
        pendingTasks: pending,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllStudentTasksForTeacher(req, res, next) {
  try {
    const filter = {};
    if (req.query.studentId) {
      filter.userId = req.query.studentId;
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status).toLowerCase();
    }
    if (req.query.priority && req.query.priority !== 'all') {
      filter.priority = String(req.query.priority).toLowerCase();
    }

    const tasks = await Task.find(filter)
      .populate('userId', 'name email studentId role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
}

export async function assignTaskToStudent(req, res, next) {
  try {
    const {
      studentId,
      title,
      description = '',
      subject,
      course = '',
      dueDate = 'Next Week',
      dueDateTime,
      priority = 'medium',
    } = req.body;

    const targetStudent = await Student.findById(studentId);
    if (!targetStudent || (targetStudent.role && targetStudent.role !== 'STUDENT')) {
      return next(new AppError('Target student not found.', 404));
    }

    const resolvedCourse = course.trim();
    const resolvedSubject = (subject || (resolvedCourse ? resolvedCourse.split(' ')[0] : 'General')).trim();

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
      dueDate: dueDate.trim(),
      dueDateTime: parsedDateTime,
      priority: String(priority).toLowerCase(),
      status: 'pending',
      progress: 0,
      userId: targetStudent._id,
      assignedBy: req.userId,
      assignedByName: req.user.name,
    });

    res.status(201).json({
      success: true,
      message: `Task assigned to ${targetStudent.name}.`,
      task,
      student: targetStudent.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}
