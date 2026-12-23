import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

async function setup() {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  t.db.prepare("INSERT INTO leads (id, name, email, message, team) VALUES (1, 'A', 'a@mail.example', 'Hi', 'accounts')").run();
  return t;
}

test('sales manager does not see accounts leads in the list', async (ctx) => {
  const t = await setup();
  ctx.after(t.close);
  const res = await t.request('/api/leads', { userId: 2 });
  assert.equal(res.body.length, 0);
});

test('sales manager cannot open or add notes to an accounts lead by id', async (ctx) => {
  const t = await setup();
  ctx.after(t.close);
  const open = await t.request('/api/leads/1', { userId: 2 });
  const note = await t.request('/api/leads/1/notes', { method: 'POST', userId: 2, body: { text: 'x' } });
  assert.equal(open.status, 404);
  assert.equal(note.status, 404);
});
