import express from 'express';
import Activity from '../models/Activity.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const items = await Activity.find().sort({ createdAt: -1 }).limit(10).populate('actor','name role');
  res.json(items);
});

export default router;
