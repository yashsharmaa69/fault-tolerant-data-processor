import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEvent } from '../src/services/normalizationService.js';
import { createEventFingerprint } from '../src/services/fingerprintService.js';

const sample = {
  source: 'client_A',
  payload: { metric: 'sales', amount: '1200', timestamp: '2024/01/01', extra: 'ignored' },
  unrecognized: true
};

test('normalizes common client fields, numeric strings, and slash dates', () => {
  const event = normalizeEvent(sample);
  assert.equal(event.clientId, 'client_A');
  assert.equal(event.metric, 'sales');
  assert.equal(event.amount, 1200);
  assert.equal(event.timestamp.toISOString(), '2024-01-01T00:00:00.000Z');
});

test('supports data wrapper and ISO timestamps', () => {
  const event = normalizeEvent({ data: { client_id: 'client_B', metric: 'views', amount: 4.5, timestamp: '2024-02-03T08:00:00Z' } });
  assert.equal(event.clientId, 'client_B');
  assert.equal(event.amount, 4.5);
  assert.equal(event.timestamp.toISOString(), '2024-02-03T08:00:00.000Z');
});

test('rejects a missing canonical field and invalid numeric input', () => {
  assert.throws(() => normalizeEvent({ source: 'client_A', payload: { amount: '2', timestamp: '2024-01-01' } }), /metric is required/);
  assert.throws(() => normalizeEvent({ source: 'client_A', payload: { metric: 'sales', amount: 'nope', timestamp: '2024-01-01' } }), /amount must be a valid number/);
  assert.throws(() => normalizeEvent({ source: 'client_A', payload: { metric: 'sales', amount: null, timestamp: '2024-01-01' } }), /amount must be a valid number/);
  assert.throws(() => normalizeEvent({ source: 'client_A', payload: { metric: 'sales', amount: true, timestamp: '2024-01-01' } }), /amount must be a valid number/);
  assert.throws(() => normalizeEvent({ source: 'client_A', payload: { metric: 'sales', amount: '2', timestamp: '2024-02-30T08:00:00Z' } }), /not a valid calendar date/);
});

test('creates deterministic fingerprints from normalized business data', () => {
  const first = normalizeEvent(sample);
  const second = normalizeEvent({ client: 'client_A', data: { metric: 'sales', amount: 1200, date: '2024-01-01' } });
  assert.equal(createEventFingerprint(first), createEventFingerprint(second));
  assert.notEqual(
    createEventFingerprint({ clientId: 'a|b', metric: 'c', amount: 1, timestamp: first.timestamp }),
    createEventFingerprint({ clientId: 'a', metric: 'b|c', amount: 1, timestamp: first.timestamp })
  );
});
