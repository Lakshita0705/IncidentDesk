import test from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import app from './app.js';

test('incident workflow', async (t) => {
  await mongoose.connect(process.env.TEST_MONGODB_URI || 'mongodb://db:27017/incidentdesk_test');
  await mongoose.connection.dropDatabase();
  const server = app.listen(0);
  t.after(async () => { server.close(); await mongoose.disconnect(); });
  const base = `http://localhost:${server.address().port}/api/incidents`;
  const send = (path, method, body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });

  assert.equal((await send('', 'POST', {})).status, 400);
  const { _id } = await (await send('', 'POST', { title: 'API down', service: 'auth', severity: 'SEV1' })).json();
  const resolved = await (await send(`/${_id}/status`, 'PATCH', { status: 'Resolved' })).json();
  assert.ok(resolved.resolvedAt);
  assert.equal(resolved.timeline.length, 2);
  assert.equal((await send(`/${_id}/notes`, 'POST', { note: '' })).status, 400);
  assert.equal((await send('/abc', 'DELETE')).status, 400);
  assert.equal((await send(`/${_id}`, 'DELETE')).status, 204);
  assert.equal((await send(`/${_id}`, 'DELETE')).status, 404);
});
