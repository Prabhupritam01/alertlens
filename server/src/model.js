import mongoose from 'mongoose';

// One incident is one "ring" of an alert. Repeats only raise `count`.
const schema = new mongoose.Schema({
  service: { type: String, required: true },
  rule: { type: String, required: true },
  count: { type: Number, default: 0 },
  open: { type: Boolean, default: true },
  status: { type: String, enum: ['new', 'acknowledged', 'resolved'], default: 'new' },
  resolvedBy: { type: String, enum: ['auto', 'person', null], default: null },
}, { timestamps: true });

// Only one OPEN incident may exist for each service and rule.
schema.index(
  { service: 1, rule: 1 },
  { unique: true, partialFilterExpression: { open: true } },
);

export const Incident = mongoose.model('Incident', schema);
