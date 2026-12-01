import Student from '../models/Student.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

export async function protect(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Authentication token is missing.', 401));
    }

    const decoded = verifyToken(token);
    const user = await Student.findById(decoded.id);
    if (!user) {
      return next(new AppError('The account for this token no longer exists.', 401));
    }

    req.user = user;
    req.userId = user._id;
    req.userRole = user.role || 'STUDENT';
    next();
  } catch (error) {
    next(error);
  }
}

export function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => String(r).toUpperCase());
  return (req, _res, next) => {
    const currentRole = String(req.userRole || req.user?.role || '').toUpperCase();
    if (!currentRole || !normalizedAllowed.includes(currentRole)) {
      return next(new AppError('Access denied. You do not have permission for this resource.', 403));
    }
    next();
  };
}
