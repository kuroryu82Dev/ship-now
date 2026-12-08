import express from 'express';
import { productRoutes } from './routes/product.routes.js';
import { userRoutes } from './routes/user.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

export function createApp({ productController, userController } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/products', productRoutes(productController));
  app.use('/api/users', userRoutes(userController));
  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));
  app.use(errorHandler);
  return app;
}
