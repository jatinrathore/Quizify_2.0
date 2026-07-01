import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

export interface IResetToken extends mongoose.Document {
  owner: mongoose.Types.ObjectId;
  resetToken: string;
  createdAt: Date;
  compareToken(token: string): Promise<boolean>;
}

const resetTokenSchema = new mongoose.Schema<IResetToken>({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resetToken: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    expires: 3600,
    default: Date.now(),
  },
});

resetTokenSchema.pre('save', async function () {
  if (this.isModified('resetToken')) {
    const hashedToken = await bcrypt.hash(this.resetToken, Number(process.env.SALT));
    this.resetToken = hashedToken;
  }
});

resetTokenSchema.methods.compareToken = async function (token: string) {
  return bcrypt.compare(token, this.resetToken);
};

export const ResetToken =
  (mongoose.models.ResetToken as mongoose.Model<IResetToken>) ||
  mongoose.model<IResetToken>('ResetToken', resetTokenSchema);
