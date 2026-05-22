import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { month, category } = req.query;

  const now = new Date();
  const selectedMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  let categoryFilter = '';
  const categoryParams = [];
  if (category) {
    categoryFilter = ' AND category = ?';
    categoryParams.push(category);
  }

  const categoryBreakdown = db.prepare(
    `SELECT category, SUM(amount) as total
     FROM transactions
     WHERE user_id = ? AND type = 'expense' AND date LIKE ?${categoryFilter}
     GROUP BY category
     ORDER BY total DESC`
  ).all(userId, `${selectedMonth}%`, ...categoryParams);

  const [year, mon] = selectedMonth.split('-').map(Number);
  const months = [];
  for (let i = 5; i >= 0; i--) {
    let m = mon - i;
    let y = year;
    while (m <= 0) {
      m += 12;
      y -= 1;
    }
    months.push(`${y}-${String(m).padStart(2, '0')}`);
  }

  const monthlyTrend = months.map((m) => {
    const incomeRow = db.prepare(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE user_id = ? AND type = 'income' AND date LIKE ?`
    ).get(userId, `${m}%`);

    const expenseRow = db.prepare(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE user_id = ? AND type = 'expense' AND date LIKE ?`
    ).get(userId, `${m}%`);

    return {
      month: m,
      income: incomeRow.total,
      expense: expenseRow.total,
    };
  });

  const [selYear, selMon] = selectedMonth.split('-').map(Number);
  const daysInMonth = new Date(selYear, selMon, 0).getDate();

  const allDailyTransactions = db.prepare(
    `SELECT date, type, SUM(amount) as total
     FROM transactions
     WHERE user_id = ? AND date LIKE ?
     GROUP BY date, type
     ORDER BY date`
  ).all(userId, `${selectedMonth}%`);

  const dailyMap = {};
  for (const row of allDailyTransactions) {
    if (!dailyMap[row.date]) {
      dailyMap[row.date] = { income: 0, expense: 0 };
    }
    dailyMap[row.date][row.type] = row.total;
  }

  let cumulativeBalance = 0;
  const dailyTrend = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${selectedMonth}-${String(d).padStart(2, '0')}`;
    const dayData = dailyMap[dateStr] || { income: 0, expense: 0 };
    cumulativeBalance += dayData.income - dayData.expense;
    dailyTrend.push({
      date: dateStr,
      income: dayData.income,
      expense: dayData.expense,
      balance: cumulativeBalance,
    });
  }

  const summaryRow = db.prepare(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense
     FROM transactions
     WHERE user_id = ? AND date LIKE ?`
  ).get(userId, `${selectedMonth}%`);

  const summary = {
    totalIncome: summaryRow.total_income,
    totalExpense: summaryRow.total_expense,
    balance: summaryRow.total_income - summaryRow.total_expense,
  };

  res.json({
    success: true,
    month: selectedMonth,
    categoryBreakdown,
    monthlyTrend,
    dailyTrend,
    summary,
  });
});
