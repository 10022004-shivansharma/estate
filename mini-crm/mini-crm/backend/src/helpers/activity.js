import Activity from '../models/Activity.js';

export async function logActivity({ type, message, actor, meta }) {
  try {
    await Activity.create({ type, message, actor, meta });
  } catch {}
}
