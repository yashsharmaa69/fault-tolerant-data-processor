import test from 'node:test';
import assert from 'node:assert/strict';
import { Event } from '../src/models/Event.js';

test('declares a unique eventHash index for database-level idempotency', () => {
  const indexes = Event.schema.indexes();
  const fingerprintIndex = indexes.find(([keys]) => keys.eventHash === 1);
  assert.ok(fingerprintIndex);
  assert.equal(fingerprintIndex[1].unique, true);
});
