import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, index: true },
  phone: String,
  status: { type: String, enum: ['New','In Progress','Closed Won','Closed Lost'], default: 'New', index: true },
  source: String,
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  archived: { type: Boolean, default: false, index: true },
}, { timestamps: true });

LeadSchema.index({ name: 'text', email: 'text', phone: 'text', source: 'text' });

export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema);
