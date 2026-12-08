import mongoose from 'mongoose';
import { USER_ROLES } from '../constants/index.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.USER },
}, { timestamps: true, versionKey: false });

export default mongoose.model('User', userSchema);
