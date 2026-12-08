import User from '../models/user.model.js';
import { databaseOperation } from './repository-error.js';

const projection = '_id name email role createdAt updatedAt';

export class UserRepository {
  getAll() {
    return databaseOperation(() => User.find({}).select(projection).sort({ createdAt: -1, _id: -1 }).lean());
  }

  getById(id) {
    return databaseOperation(() => User.findById(id).select(projection).lean());
  }

  create(data) {
    return databaseOperation(async () => {
      const user = await User.create(data);
      return this.getById(user.id);
    });
  }

  update(id, data) {
    return databaseOperation(() => User.findByIdAndUpdate(id, { $set: data }, {
      new: true, runValidators: true,
    }).select(projection).lean());
  }

  delete(id) {
    return databaseOperation(() => User.findByIdAndDelete(id).select(projection).lean());
  }
}
