import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import validate from '../middleware/validate.js';
import auth from '../middleware/auth.js';
import { register, login, refresh, logout, getProfile, updateProfile } from '../controllers/auth.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.post('/refresh', refresh);

router.post('/logout', auth, logout);

router.get('/profile', auth, getProfile);

router.put('/profile', auth, upload.single('avatar'), updateProfile);

export default router;
