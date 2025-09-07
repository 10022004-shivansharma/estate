import express from 'express';
import Lead from '../models/Lead.js';
import Customer from '../models/Customer.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validationResult } from 'express-validator';
import { leadCreateValidator, leadUpdateValidator } from '../validators/index.js';
import { buildPagination } from '../helpers/pagination.js';
import { logActivity } from '../helpers/activity.js';

const router = express.Router();

// List/search/filter/paginate
router.get('/', requireAuth, async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const { q, status, assigned } = req.query;
  const where = { archived: false };
  if (status) where.status = status;
  if (assigned) where.assignedAgent = assigned;
  if (q) where.$text = { $search: String(q) };

  // Agents only see their own; Admin sees all
  if (req.user.role === 'agent') {
    where.assignedAgent = req.user.sub;
  }

  const [items, total] = await Promise.all([
    Lead.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('assignedAgent','name role'),
    Lead.countDocuments(where)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total/limit) });
});

// Create
router.post('/', requireAuth, leadCreateValidator, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const data = { ...req.body };
  if (req.user.role === 'agent') data.assignedAgent = req.user.sub;
  const lead = await Lead.create(data);
  await logActivity({ type: 'lead_created', message: `Lead ${lead.name} created`, actor: req.user.sub, meta: { leadId: lead._id }});
  res.status(201).json(lead);
});

// Update / Reassign / Archive soft delete
router.patch('/:id', requireAuth, leadUpdateValidator, async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });

  // Ownership check for agents
  if (req.user.role === 'agent' && String(lead.assignedAgent) !== req.user.sub) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  Object.assign(lead, req.body);
  await lead.save();
  await logActivity({ type: 'lead_updated', message: `Lead ${lead.name} updated`, actor: req.user.sub, meta: { leadId: lead._id }});
  res.json(lead);
});

router.delete('/:id', requireAuth, async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(lead.assignedAgent) != req.user.sub) return res.status(403).json({ message: 'Forbidden' });
  lead.archived = true;
  await lead.save();
  await logActivity({ type: 'lead_archived', message: `Lead ${lead.name} archived`, actor: req.user.sub, meta: { leadId: lead._id }});
  res.json({ ok: true });
});

// Convert Lead -> Customer
router.post('/:id/convert', requireAuth, async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'agent' && String(lead.assignedAgent) != req.user.sub) return res.status(403).json({ message: 'Forbidden' });

  const customer = await Customer.create({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    owner: lead.assignedAgent || req.user.sub,
    tags: ['converted'],
  });
  lead.status = 'Closed Won';
  await lead.save();
  await logActivity({ type: 'lead_converted', message: `Lead ${lead.name} -> Customer`, actor: req.user.sub, meta: { leadId: lead._id, customerId: customer._id }});
  res.json({ customer });
});

export default router;
