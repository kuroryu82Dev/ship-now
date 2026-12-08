import Product from '../models/product.model.js';
import { databaseOperation } from './repository-error.js';

const projection = '_id name description price stock status createdAt updatedAt';

export class ProductRepository {
  getAll({ status } = {}) {
    const filter = status ? { status } : {};
    return databaseOperation(() => Product.find(filter).select(projection).sort({ createdAt: -1, _id: -1 }).lean());
  }

  getById(id) {
    return databaseOperation(() => Product.findById(id).select(projection).lean());
  }

  create(data) {
    return databaseOperation(async () => {
      const product = await Product.create(data);
      return this.getById(product.id);
    });
  }

  update(id, data) {
    return databaseOperation(() => Product.findByIdAndUpdate(id, { $set: data }, {
      new: true, runValidators: true,
    }).select(projection).lean());
  }

  delete(id) {
    return databaseOperation(() => Product.findByIdAndDelete(id).select(projection).lean());
  }
}
