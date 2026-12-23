import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

// Lambda's clock is UTC, so run this test the same way on any laptop.
process.env.TZ = 'UTC';

test('summary includes a lead that came in just after midnight IST', () => {
  // 00:30 IST on 10 March is 19:00 UTC on 9 March
  const { start, end } = digestWindow(new Date('2026-03-11T09:00:00+05:30'));
  const lead = new Date('2026-03-10T00:30:00+05:30');
  assert.ok(lead >= start && lead <= end);
});
