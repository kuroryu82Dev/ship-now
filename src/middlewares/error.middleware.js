import { AppError } from '../utils/app-error.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof AppError) return res.status(error.statusCode).json({ error: error.message });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'El cuerpo excede el tamaño permitido.' });
  console.error('Error interno:', error);
  res.status(500).json({ error: 'Error interno del servidor.' });
}
