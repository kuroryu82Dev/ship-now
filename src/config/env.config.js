import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['PORT', 'MONGODB_URI', 'NODE_ENV'];
const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) {
  throw new Error(`Configuración inválida: faltan ${missing.join(', ')}. Revisa tu archivo .env.`);
}

const port = Number(process.env.PORT);
const mongodbUri = process.env.MONGODB_URI.trim();
const nodeEnv = process.env.NODE_ENV.trim();

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Configuración inválida: PORT debe ser un entero entre 1 y 65535.');
}
if (!/^mongodb(?:\+srv)?:\/\/\S+$/.test(mongodbUri)) {
  throw new Error('Configuración inválida: MONGODB_URI debe comenzar con mongodb:// o mongodb+srv:// y contener una dirección.');
}
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('Configuración inválida: NODE_ENV debe ser development, test o production.');
}

export default Object.freeze({ port, mongodbUri, nodeEnv });
