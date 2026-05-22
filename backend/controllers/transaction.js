import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import exportCsv from '../utils/csvExport.js';

export const getTransactions = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { type, category, startDate, endDate, search, page = 1, limit = 10 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  let whereClause = 'WHERE user_id = ?';
  const params = [userId];

  if (type) {
    whereClause += ' AND type = ?';
    params.push(type);
  }

  if (category) {
    whereClause += ' AND category = ?';
    params.push(category);
  }

  if (startDate) {
    whereClause += ' AND date >= ?';
    params.push(startDate);
  }

  if (endDate) {
    whereClause += ' AND date <= ?';
    params.push(endDate);
  }

  if (search) {
    whereClause += ' AND note LIKE ?';
    params.push(`%${search}%`);
  }

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM transactions ${whereClause}`).get(...params);
  const total = countRow.total;

  const transactions = db.prepare(
    `SELECT * FROM transactions ${whereClause} ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, limitNum, offset);

  res.json({
    success: true,
    transactions,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const addTransaction = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { type, amount, category, note, date } = req.body;

  const result = db.prepare(
    'INSERT INTO transactions (user_id, type, amount, category, note, date) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, type, amount, category, note || null, date);

  const transaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid);

  let budgetWarning = null;

  if (type === 'expense') {
    const month = date.substring(0, 7);
    const budget = db.prepare(
      'SELECT * FROM budgets WHERE user_id = ? AND category = ? AND month = ?'
    ).get(userId, category, month);

    if (budget) {
      const spentRow = db.prepare(
        "SELECT COALESCE(SUM(amount), 0) as total_spent FROM transactions WHERE user_id = ? AND type = 'expense' AND category = ? AND date LIKE ?"
      ).get(userId, category, `${month}%`);

      const totalSpent = spentRow.total_spent;
      const percentage = (totalSpent / budget.limit_amount) * 100;

      if (percentage >= 80) {
        budgetWarning = {
          category,
          limit_amount: budget.limit_amount,
          total_spent: totalSpent,
          percentage: Math.round(percentage * 100) / 100,
          message: percentage >= 100
            ? `You have exceeded your budget for ${category} this month!`
            : `You have used ${Math.round(percentage)}% of your budget for ${category} this month.`,
        };
      }
    }
  }

  res.status(201).json({
    success: true,
    transaction,
    ...(budgetWarning && { budgetWarning }),
  });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { type, amount, category, note, date } = req.body;

  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ success: false, message: 'Transaction not found' });
  }

  if (existing.user_id !== userId) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this transaction' });
  }

  const updatedType = type || existing.type;
  const updatedAmount = amount !== undefined ? amount : existing.amount;
  const updatedCategory = category || existing.category;
  const updatedNote = note !== undefined ? note : existing.note;
  const updatedDate = date || existing.date;

  db.prepare(
    'UPDATE transactions SET type = ?, amount = ?, category = ?, note = ?, date = ? WHERE id = ?'
  ).run(updatedType, updatedAmount, updatedCategory, updatedNote, updatedDate, id);

  const transaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

  res.json({ success: true, transaction });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ success: false, message: 'Transaction not found' });
  }

  if (existing.user_id !== userId) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this transaction' });
  }

  db.prepare('DELETE FROM transactions WHERE id = ?').run(id);

  res.json({ success: true, message: 'Transaction deleted successfully' });
});

export const exportTransactions = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { type, category, startDate, endDate } = req.query;

  let whereClause = 'WHERE user_id = ?';
  const params = [userId];

  if (type) {
    whereClause += ' AND type = ?';
    params.push(type);
  }

  if (category) {
    whereClause += ' AND category = ?';
    params.push(category);
  }

  if (startDate) {
    whereClause += ' AND date >= ?';
    params.push(startDate);
  }

  if (endDate) {
    whereClause += ' AND date <= ?';
    params.push(endDate);
  }

  const transactions = db.prepare(
    `SELECT * FROM transactions ${whereClause} ORDER BY date DESC, created_at DESC`
  ).all(...params);

  exportCsv(transactions, res);
});
