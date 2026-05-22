import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import auth from '../middleware/auth.js';
import { getBudgets, setBudget, deleteBudget } from '../controllers/budget.js';

const router = Router();

router.get('/', auth, getBudgets);

router.post(
  '/',
  auth,
  [
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('limit_amount')
      .isFloat({ gt: 0 })
      .withMessage('Limit amount must be a number greater than 0'),
    body('month')
      .matches(/^\d{4}-\d{2}$/)
      .withMessage('Month must be in YYYY-MM format'),
  ],
  validate,
  setBudget
);

router.delete('/:id', auth, deleteBudget);

export default router;
