import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import Incident, { STATUSES } from './model.js';

const app = express();
app.use(cors());
app.use(express.json());

app.param('id', (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : res.status(400).json({ error: 'Invalid id' }));

// Express 4 does not catch rejected promises, so wrap async handlers.
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

async function findIncident(req, res) {
  const incident = await Incident.findById(req.params.id);
  if (!incident) res.status(404).json({ error: 'Incident not found' });
  return incident;
}

app.get('/api/incidents', handle(async (req, res) => {
  res.json(await Incident.find().sort({ createdAt: -1 }));
}));

app.post('/api/incidents', handle(async (req, res) => {
  const { title, service, severity } = req.body ?? {};
  res.status(201).json(await Incident.create({ title, service, severity, timeline: [{ note: 'Incident opened' }] }));
}));

app.patch('/api/incidents/:id/status', handle(async (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const incident = await findIncident(req, res);
  if (!incident) return;
  if (incident.status !== status) {
    incident.status = status;
    incident.resolvedAt = status === 'Resolved' ? new Date() : null;
    incident.timeline.push({ note: `Status changed to ${status}` });
    await incident.save();
  }
  res.json(incident);
}));

app.post('/api/incidents/:id/notes', handle(async (req, res) => {
  const incident = await findIncident(req, res);
  if (!incident) return;
  incident.timeline.push({ note: req.body?.note });
  res.status(201).json(await incident.save());
}));

app.delete('/api/incidents/:id', handle(async (req, res) => {
  const incident = await findIncident(req, res);
  if (!incident) return;
  await incident.deleteOne();
  res.status(204).end();
}));

app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name) || err.status === 400;
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : 'Server error' });
});

export default app;
