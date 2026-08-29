import { AppError } from './AppError.js';

function utcDate(year, month, day, original, fieldName) {
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new AppError(`${fieldName} "${original}" is not a valid calendar date`, 400, { status: 'rejected' });
  }
  return parsed;
}

export function parseSupportedDate(value, fieldName = 'timestamp') {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(`${fieldName} is required and must be a supported date`, 400, { status: 'rejected' });
  }

  const input = value.trim();
  const dateOnly = /^(\d{4})[-/](\d{2})[-/](\d{2})$/.exec(input);
  if (dateOnly) {
    return utcDate(Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3]), input, fieldName);
  }

  const isoDate = /^(\d{4})-(\d{2})-(\d{2})T/.exec(input);
  if (!isoDate) {
    throw new AppError(`${fieldName} must use YYYY/MM/DD, YYYY-MM-DD, or an ISO timestamp`, 400, { status: 'rejected' });
  }
  utcDate(Number(isoDate[1]), Number(isoDate[2]), Number(isoDate[3]), input, fieldName);

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`${fieldName} "${input}" is not a valid ISO timestamp`, 400, { status: 'rejected' });
  }
  return parsed;
}

export function parseFilterDate(value, fieldName) {
  if (!value) return undefined;
  return parseSupportedDate(value, fieldName);
}

export function endOfDayIfDateOnly(value, date) {
  return typeof value === 'string' && /^\d{4}[-/]\d{2}[-/]\d{2}$/.test(value.trim())
    ? new Date(date.getTime() + 24 * 60 * 60 * 1000 - 1)
    : date;
}
