import { UserService } from '../services/user.service.js';

export function createUserController(service = new UserService()) {
  return {
    getAll: async (req, res) => res.json({ data: await service.getAll() }),
    getById: async (req, res) => res.json({ data: await service.getById(req.params.id) }),
    create: async (req, res) => res.status(201).json({ data: await service.create(req.body) }),
    update: async (req, res) => res.json({ data: await service.update(req.params.id, req.body) }),
    delete: async (req, res) => {
      await service.delete(req.params.id);
      res.status(204).end();
    },
  };
}
