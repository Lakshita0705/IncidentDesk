import mongoose from 'mongoose';

export const SEVERITIES = ['SEV1', 'SEV2', 'SEV3'];
export const STATUSES = ['Open', 'Investigating', 'Resolved'];

const schema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  service: { type: String, required: [true, 'Service is required'], trim: true, maxlength: 60 },
  severity: { type: String, enum: SEVERITIES, default: 'SEV3' },
  status: { type: String, enum: STATUSES, default: 'Open' },
  resolvedAt: { type: Date, default: null },
  timeline: [{ note: { type: String, required: true, trim: true, maxlength: 300 }, at: { type: Date, default: Date.now } }],
}, { timestamps: true });

export default mongoose.model('Incident', schema);
