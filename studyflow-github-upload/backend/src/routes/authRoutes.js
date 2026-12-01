import { Router } from 'express';
import {
  registerStudent,
  loginStudent,
  getCurrentStudent,
  updateStudentProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateRegister, validateLogin } from '../middleware/validate.js';

const router = Router();

router.post('/register', validateRegister, registerStudent);
router.post('/login', validateLogin, loginStudent);
router.get('/me', protect, getCurrentStudent);
router.put('/profile', protect, updateStudentProfile);

export default router;
