import { AppError } from './app-error.js';

export function validateId(id) {
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) {
    throw new AppError('El id debe ser un identificador hexadecimal de 24 caracteres.');
  }
}

export function validateBody(body, allowedFields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Envía un objeto JSON.');
  }
  const fields = Object.keys(body);
  if (!fields.length) throw new AppError('El cuerpo no puede estar vacío.');
  const unknown = fields.filter((field) => !allowedFields.includes(field));
  if (unknown.length) throw new AppError(`Campos no permitidos: ${unknown.join(', ')}.`);
}

export function requiredText(value, field, maxLength = 200) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new AppError(`${field} debe ser un texto de entre 1 y ${maxLength} caracteres.`);
  }
  return value.trim();
}
