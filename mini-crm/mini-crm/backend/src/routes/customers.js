import express from 'express';
import Customer from '../models/Customer.js';
import { requireAuth } from '../middleware/auth.js';
import { buildPagination } from '../helpers/pagination.js';
import { validationResult } from 'express-validator';
import { customerCreateValidator } from '../validators/index.js';
import { logActivity } from '../helpers/activity.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const where = {};
  if (req.user.role === 'agent') where.owner = req.user.sub;

  const [items, total] = await Promise.all([
    Customer.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-notes').populate('owner','name role'),
    Customer.countDocuments(where)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total/limit) });
});

router.get('/:id', requireAuth, async (req, res) => {
  const c = await Customer.findById(req.params.id).populate('owner','name role').populate('notes.createdBy','name');
  if (!c) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(c.owner) !== req.user.sub) return res.status(403).json({ message: 'Forbidden' });
  res.json(c);
});

router.post('/', requireAuth, customerCreateValidator, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const data = { ...req.body };
  if (req.user.role === 'agent') data.owner = req.user.sub;
  const c = await Customer.create(data);
  await logActivity({ type: 'customer_created', message: `Customer ${c.name} created`, actor: req.user.sub, meta: { customerId: c._id }});
  res.status(201).json(c);
});

router.patch('/:id', requireAuth, async (req, res) => {
  const c = await Customer.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(c.owner) !== req.user.sub) return res.status(403).json({ message: 'Forbidden' });
  Object.assign(c, req.body);
  await c.save();
  await logActivity({ type: 'customer_updated', message: `Customer ${c.name} updated`, actor: req.user.sub, meta: { customerId: c._id }});
  res.json(c);
});

router.post('/:id/notes', requireAuth, async (req, res) => {
  const c = await Customer.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(c.owner) !== req.user.sub) return res.status(403).json({ message: 'Forbidden' });
  c.notes.unshift({ body: req.body.body || '', createdBy: req.user.sub });
  c.notes = c.notes.slice(0, 50);
  await c.save();
  await logActivity({ type: 'customer_note', message: `Note added to ${c.name}`, actor: req.user.sub, meta: { customerId: c._id }});
  res.json(c.notes.slice(0,5));
});

export default router;
