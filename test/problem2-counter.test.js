import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { startTestServer } from './helpers.js';

test('two copies of the API show the same Leads today count', async (ctx) => {
  const first = await startTestServer();
  ctx.after(first.close);
  // a second copy of the app using the same database, like a second Lambda
  const app = createApp({ db: first.db });
  const server = app.listen(0);
  ctx.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));

  await first.request('/api/leads', {
    method: 'POST',
    body: { name: 'A', email: 'a@mail.example', message: 'Hi' },
  });
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/stats`);
  assert.deepEqual(await res.json(), { leadsToday: 1 });

});
