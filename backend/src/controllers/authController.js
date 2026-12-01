import Student from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';

export async function registerStudent(req, res, next) {
  try {
    const {
      name,
      fullName,
      email,
      password,
      major,
      university,
      degree,
      classYear,
      gradDate,
    } = req.body;

    const normalizedEmail = email.trim().toLowerCase();
    const existingStudent = await Student.findOne({ email: normalizedEmail });
    if (existingStudent) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const student = await Student.create({
      name: (name ?? fullName).trim(),
      email: normalizedEmail,
      password,
      role: 'STUDENT',
      ...(major && { major: major.trim() }),
      ...(university && { university: university.trim() }),
      ...(degree && { degree: degree.trim() }),
      ...(classYear && { classYear: classYear.trim() }),
      ...(gradDate && { gradDate: gradDate.trim() }),
    });

    const token = signToken(student._id.toString(), student.role);
    const userPayload = student.toJSON();

    res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      token,
      student: userPayload,
      user: userPayload,
    });
  } catch (error) {
    next(error);
  }
}

export async function loginStudent(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const student = await Student.findOne({ email: normalizedEmail }).select('+password');
    if (!student) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signToken(student._id.toString(), student.role || 'STUDENT');
    const userPayload = student.toJSON();

    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      student: userPayload,
      user: userPayload,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentStudent(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      student: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStudentProfile(req, res, next) {
  try {
    const allowedFields = [
      'name',
      'major',
      'gradDate',
      'bio',
      'university',
      'degree',
      'classYear',
      'location',
      'timezone',
      'notifications',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid profile fields provided for update.', 400));
    }

    const updatedStudent = await Student.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      student: updatedStudent.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}
