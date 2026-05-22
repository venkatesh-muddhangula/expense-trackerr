import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getBudgets = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { month } = req.query;

  if (!month) {
    return res.status(400).json({ success: false, message: 'Month query parameter is required (format: YYYY-MM)' });
  }

  const budgets = db.prepare(
    'SELECT * FROM budgets WHERE user_id = ? AND month = ?'
  ).all(userId, month);

  const spending = db.prepare(
    `SELECT category, COALESCE(SUM(amount), 0) as total_spent
     FROM transactions
     WHERE user_id = ? AND type = 'expense' AND date LIKE ?
     GROUP BY category`
  ).all(userId, `${month}%`);

  const spendingMap = {};
  for (const row of spending) {
    spendingMap[row.category] = row.total_spent;
  }

  const budgetsWithSpending = budgets.map((budget) => ({
    ...budget,
    spent: spendingMap[budget.category] || 0,
    remaining: budget.limit_amount - (spendingMap[budget.category] || 0),
    percentage: Math.round(((spendingMap[budget.category] || 0) / budget.limit_amount) * 100 * 100) / 100,
  }));

  res.json({ success: true, budgets: budgetsWithSpending });
});

export const setBudget = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { category, limit_amount, month } = req.body;

  db.prepare(
    'INSERT OR REPLACE INTO budgets (user_id, category, limit_amount, month) VALUES (?, ?, ?, ?)'
  ).run(userId, category, limit_amount, month);

  const budget = db.prepare(
    'SELECT * FROM budgets WHERE user_id = ? AND category = ? AND month = ?'
  ).get(userId, category, month);

  const spentRow = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) as total_spent
     FROM transactions
     WHERE user_id = ? AND type = 'expense' AND category = ? AND date LIKE ?`
  ).get(userId, category, `${month}%`);

  res.json({
    success: true,
    budget: {
      ...budget,
      spent: spentRow.total_spent,
      remaining: budget.limit_amount - spentRow.total_spent,
      percentage: Math.round((spentRow.total_spent / budget.limit_amount) * 100 * 100) / 100,
    },
  });
});

export const deleteBudget = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM budgets WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ success: false, message: 'Budget not found' });
  }

  if (existing.user_id !== userId) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this budget' });
  }

  db.prepare('DELETE FROM budgets WHERE id = ?').run(id);

  res.json({ success: true, message: 'Budget deleted successfully' });
});
