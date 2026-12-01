import { Router } from 'express';
import {
  getRegisteredStudents,
  getStudentTasksByTeacher,
  getAllStudentTasksForTeacher,
  assignTaskToStudent,
} from '../controllers/teacherController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateObjectId, validateTeacherAssignTask } from '../middleware/validate.js';

const router = Router();

// All teacher routes require valid JWT + TEACHER role
router.use(protect, authorizeRoles('TEACHER'));

router.get('/students', getRegisteredStudents);
router.get('/students/:id/tasks', validateObjectId, getStudentTasksByTeacher);
router.get('/tasks', getAllStudentTasksForTeacher);
router.post('/tasks', validateTeacherAssignTask, assignTaskToStudent);

export default router;
