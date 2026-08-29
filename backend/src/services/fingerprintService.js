import crypto from 'node:crypto';

export function createEventFingerprint({ clientId, metric, amount, timestamp }) {
  const canonicalString = JSON.stringify([clientId, metric, amount, timestamp.toISOString()]);
  return crypto.createHash('sha256').update(canonicalString).digest('hex');
}
