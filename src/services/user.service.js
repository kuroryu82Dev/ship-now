import { UserRepository } from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';
import { AppError } from '../utils/app-error.js';
import { validateId, validateBody, requiredText } from '../utils/validation.js';

export class UserService {
  constructor(repository = new UserRepository()) {
    this.repository = repository;
  }

  getAll() {
    return this.repository.getAll();
  }

  async getById(id) {
    validateId(id);
    const user = await this.repository.getById(id);
    if (!user) throw new AppError('Usuario no encontrado.', 404);
    return user;
  }

  normalize(body, partial = false) {
    validateBody(body, ['name', 'email', 'role']);
    const data = {};
    if (!partial || Object.hasOwn(body, 'name')) data.name = requiredText(body.name, 'name');
    if (!partial || Object.hasOwn(body, 'email')) {
      data.email = requiredText(body.email, 'email', 254).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        throw new AppError('email debe tener un formato válido.');
      }
    }
    if (Object.hasOwn(body, 'role')) {
      if (!Object.values(USER_ROLES).includes(body.role)) throw new AppError('role no es válido.');
      data.role = body.role;
    } else if (!partial) {
      data.role = USER_ROLES.USER;
    }
    return data;
  }

  create(body) {
    return this.repository.create(this.normalize(body));
  }

  async update(id, body) {
    validateId(id);
    const user = await this.repository.update(id, this.normalize(body, true));
    if (!user) throw new AppError('Usuario no encontrado.', 404);
    return user;
  }

  async delete(id) {
    validateId(id);
    const user = await this.repository.delete(id);
    if (!user) throw new AppError('Usuario no encontrado.', 404);
  }
}
