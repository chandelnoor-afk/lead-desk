import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';

test('notes written before the migration keep their text', () => {
  // start with only the first two migrations, then add an old note
  const oldDir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', file), join(oldDir, file));
  }
  const db = openDb();
  migrate(db, oldDir);
  db.exec(`
    INSERT INTO users VALUES (1, 'A', 'a@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'B', 'b@test.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called once');
  `);

  migrate(db);
  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called once');
});
