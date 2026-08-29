import { Event } from '../models/Event.js';

export async function getAggregation({ client, from, to }) {
  const match = { status: 'processed' };
  if (client) match.clientId = client;
  if (from || to) {
    match.timestamp = {};
    if (from) match.timestamp.$gte = from;
    if (to) match.timestamp.$lte = to;
  }

  const [summary] = await Event.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [{ $group: { _id: null, totalEvents: { $sum: 1 }, totalAmount: { $sum: '$amount' } } }],
        byClient: [
          { $group: { _id: '$clientId', eventCount: { $sum: 1 }, totalAmount: { $sum: '$amount' } } },
          { $project: { _id: 0, clientId: '$_id', eventCount: 1, totalAmount: 1 } },
          { $sort: { clientId: 1 } }
        ]
      }
    }
  ]);

  const totals = summary?.totals?.[0] || { totalEvents: 0, totalAmount: 0 };
  return { ...totals, byClient: summary?.byClient || [] };
}

