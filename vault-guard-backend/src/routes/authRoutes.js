import express from 'express';
import cookieParser from 'cookie-parser';
import { body } from 'express-validator';
import { register, login, logout, refresh, profile } from '../controllers/authController.js';
import authenticate from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(cookieParser());

router.post('/register', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 chars'),
  body('name').optional().trim().isLength({ min: 1 })
], register);

router.post('/login', [
  body('email').isEmail(),
  body('password').exists()
], login);

router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/profile', authenticate, profile);

export default router;
