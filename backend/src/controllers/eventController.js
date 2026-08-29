import { Event } from '../models/Event.js';
import { getAggregation } from '../services/aggregationService.js';
import { createEventFingerprint } from '../services/fingerprintService.js';
import { normalizeEvent } from '../services/normalizationService.js';
import { AppError } from '../utils/AppError.js';
import { endOfDayIfDateOnly, parseFilterDate } from '../utils/dateUtils.js';

function eventResponse(event) {
  return {
    id: event._id,
    clientId: event.clientId,
    metric: event.metric,
    amount: event.amount,
    timestamp: event.timestamp,
    status: event.status,
    error: event.error,
    createdAt: event.createdAt
  };
}

function buildFilters(query, defaultStatus, { allowStatus = true } = {}) {
  const { status } = query;
  const client = query.client === undefined ? undefined : String(query.client).trim();
  if (!allowStatus && status) {
    throw new AppError('status filtering is not supported for aggregation', 400);
  }
  const selectedStatus = status || defaultStatus;
  if (selectedStatus && !['processed', 'failed', 'rejected'].includes(selectedStatus)) {
    throw new AppError('status must be processed, failed, or rejected', 400);
  }
  const from = parseFilterDate(query.from, 'from');
  const toDate = parseFilterDate(query.to, 'to');
  const to = toDate ? endOfDayIfDateOnly(query.to, toDate) : undefined;
  if (from && to && from > to) throw new AppError('from must be before to', 400);

  const filter = {};
  if (client) filter.clientId = client;
  if (selectedStatus) filter.status = selectedStatus;
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = from;
    if (to) filter.timestamp.$lte = to;
  }
  return { filter, from, to, selectedStatus };
}

export async function createEvent(req, res, next) {
  const rawData = req.body;
  let eventHash;
  try {
    const normalized = normalizeEvent(rawData);
    if (rawData.simulateFailure === true) {
      throw new AppError('Simulated failure: event was not written and can be retried safely', 503, { status: 'failed' });
    }
    eventHash = createEventFingerprint(normalized);
    const event = await Event.create({ ...normalized, eventHash, status: 'processed' });
    return res.status(201).json({ success: true, message: 'Event processed', event: eventResponse(event) });
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await Event.findOne({ eventHash: error.keyValue?.eventHash || eventHash }).lean();
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: 'Duplicate event ignored; the original event was already processed',
        event: existing ? eventResponse(existing) : undefined
      });
    }
    if (error instanceof AppError && error.status === 'rejected') {
      try {
        const clientId = ['client_id', 'clientId', 'source', 'client']
          .map((key) => rawData?.[key])
          .find((value) => typeof value === 'string' && value.trim());
        await Event.create({ rawData, clientId, status: 'rejected', error: error.message });
      } catch (recordError) {
        console.error(`Unable to record rejected event: ${recordError.message}`);
      }
    }
    return next(error);
  }
}

export async function listEvents(req, res, next) {
  try {
    const { filter } = buildFilters(req.query, 'processed');
    const events = await Event.find(filter).sort({ timestamp: -1, createdAt: -1 }).lean();
    res.json({ success: true, events: events.map(eventResponse) });
  } catch (error) { next(error); }
}

export async function listFailedEvents(req, res, next) {
  try {
    const { filter, selectedStatus } = buildFilters(req.query, undefined);
    if (selectedStatus && !['failed', 'rejected'].includes(selectedStatus)) {
      throw new AppError('status must be failed or rejected for this endpoint', 400);
    }
    filter.status = selectedStatus || { $in: ['failed', 'rejected'] };
    const events = await Event.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, events: events.map(eventResponse) });
  } catch (error) { next(error); }
}

export async function aggregateEvents(req, res, next) {
  try {
    const { from, to } = buildFilters(req.query, undefined, { allowStatus: false });
    const aggregation = await getAggregation({ client: req.query.client, from, to });
    res.json({ success: true, aggregation });
  } catch (error) { next(error); }
}
