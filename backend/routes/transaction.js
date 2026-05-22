import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import auth from '../middleware/auth.js';
import {
  getTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactions,
} from '../controllers/transaction.js';

const router = Router();

const VALID_CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Salary', 'Freelance', 'Entertainment', 'Others'];

const transactionValidation = [
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a number greater than 0'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be either income or expense'),
  body('category')
    .isIn(VALID_CATEGORIES)
    .withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Date must be a valid date format (YYYY-MM-DD)'),
];

router.get('/export', auth, exportTransactions);

router.get('/', auth, getTransactions);

router.post('/', auth, transactionValidation, validate, addTransaction);

router.put('/:id', auth, transactionValidation, validate, updateTransaction);

router.delete('/:id', auth, deleteTransaction);

export default router;
