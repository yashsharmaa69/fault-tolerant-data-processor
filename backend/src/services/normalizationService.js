import { AppError } from '../utils/AppError.js';
import { parseSupportedDate } from '../utils/dateUtils.js';

const pickFirst = (object, keys) => keys.map((key) => object?.[key]).find((value) => value !== undefined && value !== null);

function normalizeClientId(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError('client_id is required (supported names: source, client, client_id)', 400, { status: 'rejected' });
  }
  return value.trim();
}

function normalizeMetric(value) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError('metric is required and must be a non-empty string', 400, { status: 'rejected' });
  }
  return value.trim();
}

function normalizeAmount(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new AppError('amount must be a valid number', 400, { status: 'rejected' });
    }
    return value;
  }

  if (typeof value !== 'string') {
    throw new AppError('amount must be a valid number', 400, { status: 'rejected' });
  }

  const input = value.trim();
  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(input)) {
    throw new AppError('amount must be a valid number', 400, { status: 'rejected' });
  }
  const amount = Number(input);
  if (!Number.isFinite(amount)) {
    throw new AppError('amount must be a valid number', 400, { status: 'rejected' });
  }
  return amount;
}

export function normalizeEvent(rawData) {
  if (!rawData || Array.isArray(rawData) || typeof rawData !== 'object') {
    throw new AppError('Event body must be a JSON object', 400, { status: 'rejected' });
  }

  const payload = [rawData.payload, rawData.data, rawData.event].find(
    (value) => value && !Array.isArray(value) && typeof value === 'object'
  ) || rawData;
  const clientId = normalizeClientId(
    pickFirst(rawData, ['client_id', 'clientId', 'source', 'client']) ??
    pickFirst(payload, ['client_id', 'clientId', 'source', 'client'])
  );
  const metric = normalizeMetric(
    pickFirst(payload, ['metric', 'name', 'type']) ?? pickFirst(rawData, ['metric', 'name', 'type'])
  );
  const amount = normalizeAmount(
    pickFirst(payload, ['amount', 'value', 'total']) ?? pickFirst(rawData, ['amount', 'value', 'total'])
  );
  const timestamp = parseSupportedDate(
    pickFirst(payload, ['timestamp', 'date', 'time']) ?? pickFirst(rawData, ['timestamp', 'date', 'time'])
  );

  return { clientId, metric, amount, timestamp, rawData };
}
