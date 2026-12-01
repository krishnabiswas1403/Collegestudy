import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../controllers/taskController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import {
  validateObjectId,
  validateTaskCreate,
  validateTaskUpdate,
  validateTaskStatus,
} from '../middleware/validate.js';

const router = Router();

// All personal task routes require a valid JWT and STUDENT role
router.use(protect, authorizeRoles('STUDENT'));

router.route('/').get(getTasks).post(validateTaskCreate, createTask);

router
  .route('/:id')
  .get(validateObjectId, getTaskById)
  .put(validateObjectId, validateTaskUpdate, updateTask)
  .delete(validateObjectId, deleteTask);

router.patch('/:id/status', validateObjectId, validateTaskStatus, updateTaskStatus);

export default router;
