import { Router } from 'express';
import { createProductController } from '../controllers/product.controller.js';

export function productRoutes(controller = createProductController()) {
  const router = Router();
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.delete);
  return router;
}
