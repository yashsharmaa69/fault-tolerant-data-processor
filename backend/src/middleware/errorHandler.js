import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ success: false, status: 'failed', message: 'Route not found', error: 'Route not found' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({
      success: false,
      status: 'rejected',
      message: 'Malformed JSON request body',
      error: 'Malformed JSON request body'
    });
  }
  if (error?.code === 11000) {
    return res.status(200).json({ success: true, duplicate: true, message: 'Duplicate event ignored' });
  }
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof AppError ? error.message : 'Unexpected server error';
  if (statusCode >= 500 && !(error instanceof AppError)) console.error(error);
  return res.status(statusCode).json({
    success: false,
    status: error.status || (statusCode === 400 ? 'rejected' : 'failed'),
    message,
    error: message
  });
}
