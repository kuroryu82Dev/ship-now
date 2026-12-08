import { ProductRepository } from '../repositories/product.repository.js';
import { PRODUCT_STATUS } from '../constants/index.js';
import { AppError } from '../utils/app-error.js';
import { validateId, validateBody, requiredText } from '../utils/validation.js';

export class ProductService {
  constructor(repository = new ProductRepository()) {
    this.repository = repository;
  }

  getAll(query = {}) {
    const { status } = query;
    if (status !== undefined && !Object.values(PRODUCT_STATUS).includes(status)) {
      throw new AppError('El filtro status no es válido.');
    }
    return this.repository.getAll({ status });
  }

  async getById(id) {
    validateId(id);
    const product = await this.repository.getById(id);
    if (!product) throw new AppError('Producto no encontrado.', 404);
    return product;
  }

  normalize(body, partial = false) {
    validateBody(body, ['name', 'description', 'price', 'stock']);
    const data = {};
    if (!partial || Object.hasOwn(body, 'name')) data.name = requiredText(body.name, 'name');
    if (Object.hasOwn(body, 'description')) {
      if (typeof body.description !== 'string' || body.description.length > 2000) {
        throw new AppError('description debe ser un texto de hasta 2000 caracteres.');
      }
      data.description = body.description.trim();
    }
    if (!partial || Object.hasOwn(body, 'price')) {
      if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
        throw new AppError('price debe ser un número mayor o igual a cero.');
      }
      data.price = body.price;
    }
    if (!partial || Object.hasOwn(body, 'stock')) {
      if (!Number.isSafeInteger(body.stock) || body.stock < 0) {
        throw new AppError('stock debe ser un entero mayor o igual a cero.');
      }
      data.stock = body.stock;
      data.status = body.stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
    }
    return data;
  }

  create(body) {
    return this.repository.create(this.normalize(body));
  }

  async update(id, body) {
    validateId(id);
    const product = await this.repository.update(id, this.normalize(body, true));
    if (!product) throw new AppError('Producto no encontrado.', 404);
    return product;
  }

  async delete(id) {
    validateId(id);
    const product = await this.repository.delete(id);
    if (!product) throw new AppError('Producto no encontrado.', 404);
  }
}
