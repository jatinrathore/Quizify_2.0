import mongoose from 'mongoose';
import Joi from 'joi';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

export interface IUser extends mongoose.Document {
  name: string;
  email: string;
  password: string;
  verified: boolean;
  generateAuthToken(): string;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}

const userSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 4,
    maxlength: 50,
  },
  email: {
    type: String,
    unique: true,
    required: true,
    minlength: 15,
    maxlength: 255,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    maxlength: 255,
  },
  verified: {
    type: Boolean,
    default: false,
  },
});

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    const hashedPassword = await bcrypt.hash(this.password, Number(process.env.SALT));
    this.password = hashedPassword;
  }
});

userSchema.methods.generateAuthToken = function () {
  return jwt.sign({ email: this.email }, process.env.JWT_PRIVATE_KEY!, { expiresIn: '2d' });
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { userId: this._id, email: this.email },
    process.env.JWT_PRIVATE_KEY!,
    { expiresIn: '15m' }
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { userId: this._id },
    process.env.JWT_REFRESH_PRIVATE_KEY || process.env.JWT_PRIVATE_KEY!,
    { expiresIn: '7d' }
  );
};

export const User = (mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>('User', userSchema);

export function validateUser(user: { name: string; email: string; password: string }) {
  const schema = Joi.object({
    name: Joi.string().required().min(4).max(50).trim().label('Name').messages({
      'string.empty': 'Please enter your name',
      'string.min': 'Name must be at least {#limit} characters',
      'string.max': 'Name cannot exceed {#limit} characters',
      'any.required': 'Please enter your name',
    }),
    email: Joi.string().required().min(15).max(255).email().label('Email').messages({
      'string.empty': 'Email address is required',
      'string.email': 'Please enter a valid email address',
      'string.min': 'Email must be at least {#limit} characters',
      'string.max': 'Email cannot exceed {#limit} characters',
      'any.required': 'Email address is required',
    }),
    password: Joi.string().required().min(8).max(255).label('Password').messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least {#limit} characters',
      'string.max': 'Password cannot exceed {#limit} characters',
      'any.required': 'Password is required',
    }),
  });
  return schema.validate(user);
}
