const db = require('../config/db');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'Completed'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// A task is overdue when still Pending and its due date is before today.
const SELECT_TASK = `
  SELECT id, title, description, priority, status, due_date AS dueDate,
         created_at AS createdAt, updated_at AS updatedAt,
         (status = 'Pending' AND due_date IS NOT NULL AND due_date < date('now','localtime')) AS isOverdue
  FROM tasks`;

const shape = (t) => ({ ...t, isOverdue: Boolean(Number(t.isOverdue)) });

function validate(body, { partial = false } = {}) {
  const out = {};
  if (!partial || body.title !== undefined) {
    const title = String(body.title ?? '').trim();
    if (!title) return { error: 'Task title is required.' };
    if (title.length > 200) return { error: 'Title must be 200 characters or fewer.' };
    out.title = title;
  }
  if (!partial || body.description !== undefined) {
    out.description = String(body.description ?? '').trim();
  }
  if (!partial || body.priority !== undefined) {
    const p = body.priority ?? 'Medium';
    if (!PRIORITIES.includes(p)) return { error: 'Priority must be Low, Medium or High.' };
    out.priority = p;
  }
  if (!partial || body.status !== undefined) {
    const s = body.status ?? 'Pending';
    if (!STATUSES.includes(s)) return { error: 'Status must be Pending or Completed.' };
    out.status = s;
  }
  if (!partial || body.dueDate !== undefined) {
    const d = body.dueDate || null;
    if (d !== null) {
      if (!DATE_RE.test(d) || Number.isNaN(Date.parse(d))) return { error: 'Due date must be a valid date.' };
    }
    out.due_date = d;
  }
  return { data: out };
}

exports.list = async (req, res) => {
  try {
    const where = ['user_id = ?'];
    const params = [req.userId];
    const { search, status, priority, sort, limit } = req.query;

    if (search) { where.push('title LIKE ?'); params.push(`%${String(search).trim()}%`); }
    if (STATUSES.includes(status)) { where.push('status = ?'); params.push(status); }
    if (PRIORITIES.includes(priority)) { where.push('priority = ?'); params.push(priority); }
    if (status === 'Overdue') where.push("status = 'Pending' AND due_date IS NOT NULL AND due_date < date('now','localtime')");

    let order = 'created_at DESC';
    if (sort === 'due_asc') order = 'due_date IS NULL, due_date ASC, id DESC';
    if (sort === 'due_desc') order = 'due_date IS NULL, due_date DESC, id DESC';

    let sql = `${SELECT_TASK} WHERE ${where.join(' AND ')} ORDER BY ${order}`;
    const lim = parseInt(limit, 10);
    if (lim > 0 && lim <= 100) sql += ` LIMIT ${lim}`;

    const [rows] = await db.execute(sql, params);
    res.json({ tasks: rows.map(shape) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load tasks.' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.execute(`${SELECT_TASK} WHERE id = ? AND user_id = ?`, [req.params.id, req.userId]);
    if (!rows.length) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task: shape(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not load task.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { data, error } = validate(req.body);
    if (error) return res.status(400).json({ message: error });
    const [result] = await db.execute(
      'INSERT INTO tasks (user_id, title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
      [req.userId, data.title, data.description, data.priority, data.status, data.due_date]
    );
    const [rows] = await db.execute(`${SELECT_TASK} WHERE id = ? AND user_id = ?`, [result.insertId, req.userId]);
    res.status(201).json({ task: shape(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not create task.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { data, error } = validate(req.body, { partial: true });
    if (error) return res.status(400).json({ message: error });
    const keys = Object.keys(data);
    if (!keys.length) return res.status(400).json({ message: 'Nothing to update.' });

    const sets = [...keys.map((k) => `${k} = ?`), 'updated_at = CURRENT_TIMESTAMP'].join(', ');
    const [result] = await db.execute(
      `UPDATE tasks SET ${sets} WHERE id = ? AND user_id = ?`,
      [...keys.map((k) => data[k]), req.params.id, req.userId]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    const [rows] = await db.execute(`${SELECT_TASK} WHERE id = ? AND user_id = ?`, [req.params.id, req.userId]);
    res.json({ task: shape(rows[0]) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not update task.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not delete task.' });
  }
};
