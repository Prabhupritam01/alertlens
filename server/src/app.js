import express from 'express';
import { Incident } from './model.js';
import { validateAlert, judge } from './logic.js';

export const app = express();
app.use(express.json());

async function fire(key) {
  const update = () => Incident.findOneAndUpdate(
    { ...key, open: true },
    { $inc: { count: 1 } },
    { upsert: true, new: true },
  );
  try {
    return await update();
  } catch (err) {
    if (err.code !== 11000) throw err; // two alerts arrived together
    return update();
  }
}

// A cleared alert closes the incident. If nobody touched it, it cleared itself.
async function clear(key) {
  return Incident.findOneAndUpdate(
    { ...key, open: true },
    [
      {
        $set: {
          resolvedBy: { $cond: [{ $eq: ['$status', 'new'] }, 'auto', 'person'] },
          status: 'resolved',
          open: false,
        },
      },
    ],
    { new: true },
  );
}

app.post('/api/alerts', async (req, res) => {
  const error = validateAlert(req.body);
  if (error) return res.status(400).json({ error });
  const key = { service: req.body.service.trim(), rule: req.body.rule.trim() };
  const incident = req.body.type === 'clear' ? await clear(key) : await fire(key);
  if (!incident) return res.status(404).json({ error: 'No open incident to clear' });
  res.status(201).json(incident);
});

app.get('/api/incidents', async (req, res) => {
  res.json(await Incident.find({ open: true }).sort({ createdAt: -1 }));
});

const actions = {
  acknowledge: { status: 'acknowledged' },
  resolve: { status: 'resolved', open: false, resolvedBy: 'person' },
};

app.patch('/api/incidents/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  if (!Object.hasOwn(actions, action)) return res.status(400).json({ error: 'Unknown action' });
  const incident = await Incident.findOneAndUpdate(
    { _id: id, open: true }, actions[action], { new: true },
  );
  if (!incident) return res.status(404).json({ error: 'Open incident not found' });
  res.json(incident);
});

app.get('/api/noise', async (req, res) => {
  const rows = await Incident.aggregate([
    { $match: { open: false } },
    { $group: {
      _id: { service: '$service', rule: '$rule' },
      total: { $sum: 1 },
      selfCleared: { $sum: { $cond: [{ $eq: ['$resolvedBy', 'auto'] }, 1, 0] } },
    } },
    { $sort: { selfCleared: -1 } },
  ]);
  res.json(rows.map((r) => ({ ...r._id, total: r.total, selfCleared: r.selfCleared,
    ...judge(r.total, r.selfCleared) })));
});

app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});
