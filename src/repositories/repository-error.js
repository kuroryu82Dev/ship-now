import { AppError } from '../utils/app-error.js';

export async function databaseOperation(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code === 11000) throw new AppError('Ya existe un usuario con ese email.', 409);
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      throw new AppError('Los datos no cumplen el esquema de almacenamiento.');
    }
    throw error;
  }
}
