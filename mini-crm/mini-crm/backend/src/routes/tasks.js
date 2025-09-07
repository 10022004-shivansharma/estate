import express from 'express';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { taskCreateValidator } from '../validators/index.js';
import { validationResult } from 'express-validator';
import { buildPagination } from '../helpers/pagination.js';
import { logActivity } from '../helpers/activity.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const where = {};
  if (req.user.role === 'agent') where.owner = req.user.sub;
  if (req.query.owner) where.owner = req.query.owner;
  if (req.query.status) where.status = req.query.status;
  if (req.query.due === 'overdue') where.dueDate = { $lt: new Date() };

  const [items, total] = await Promise.all([
    Task.find(where).sort({ dueDate: 1 }).skip(skip).limit(limit),
    Task.countDocuments(where)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total/limit) });
});

router.post('/', requireAuth, taskCreateValidator, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
  const data = { ...req.body, owner: req.user.role === 'agent' ? req.user.sub : (req.body.owner || req.user.sub) };
  const t = await Task.create(data);
  await logActivity({ type: 'task_created', message: `Task ${t.title} created`, actor: req.user.sub, meta: { taskId: t._id }});
  res.status(201).json(t);
});

router.patch('/:id', requireAuth, async (req, res) => {
  const t = await Task.findById(req.params.id);
  if (!t) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(t.owner) !== req.user.sub) return res.status(403).json({ message: 'Forbidden' });
  Object.assign(t, req.body);
  await t.save();
  await logActivity({ type: 'task_updated', message: `Task ${t.title} updated`, actor: req.user.sub, meta: { taskId: t._id }});
  res.json(t);
});

export default router;
