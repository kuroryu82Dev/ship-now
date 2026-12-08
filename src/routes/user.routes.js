import { Router } from 'express';
import { createUserController } from '../controllers/user.controller.js';

export function userRoutes(controller = createUserController()) {
  const router = Router();
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.delete);
  return router;
}
