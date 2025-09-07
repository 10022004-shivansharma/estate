import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema({
  type: String,         // e.g., 'lead_created', 'customer_converted', 'task_updated'
  message: String,
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  meta: Object,
}, { timestamps: true });

export default mongoose.models.Activity || mongoose.model('Activity', ActivitySchema);
