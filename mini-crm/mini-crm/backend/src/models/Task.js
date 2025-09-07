import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: Date,
  status: { type: String, enum: ['Open','In Progress','Done'], default: 'Open', index: true },
  priority: { type: String, enum: ['Low','Medium','High'], default: 'Medium' },
  relatedType: { type: String, enum: ['Lead','Customer'], required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
}, { timestamps: true });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);
