import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  body: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const DealSchema = new mongoose.Schema({
  title: String,
  amount: Number,
  stage: String,
}, { timestamps: true });

const CustomerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  company: String,
  email: { type: String, index: true },
  phone: String,
  notes: [NoteSchema],
  tags: [String],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  deals: [DealSchema],
}, { timestamps: true });

export default mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
