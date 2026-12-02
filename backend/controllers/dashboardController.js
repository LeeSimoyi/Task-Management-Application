const db = require('../config/db');

exports.stats = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT
         COUNT(*) AS total,
         COALESCE(SUM(status = 'Pending'), 0) AS pending,
         COALESCE(SUM(status = 'Completed'), 0) AS completed,
         COALESCE(SUM(status = 'Pending' AND due_date IS NOT NULL AND due_date < date('now','localtime')), 0) AS overdue
       FROM tasks WHERE user_id = ?`,
      [req.userId]
    );
    const r = rows[0];
    res.json({ total: Number(r.total), pending: Number(r.pending), completed: Number(r.completed), overdue: Number(r.overdue) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load statistics.' });
  }
};
