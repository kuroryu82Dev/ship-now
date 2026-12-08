import config from './config/index.js';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './repositories/database.js';

try {
  await connectDatabase(config.mongodbUri);
  const server = createApp().listen(config.port, () => {
    console.log(`ShipNow disponible en http://localhost:${config.port} (${config.nodeEnv})`);
  });
  server.on('error', async (error) => {
    console.error(`No se pudo iniciar el servidor HTTP: ${error.message}`);
    await disconnectDatabase();
    process.exitCode = 1;
  });
  const shutdown = () => {
    server.close(async () => {
      await disconnectDatabase();
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch {
  console.error('No se pudo conectar con MongoDB. Revisa MONGODB_URI y la disponibilidad de la base de datos.');
  await disconnectDatabase();
  process.exitCode = 1;
}
