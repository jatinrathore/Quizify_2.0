import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

export interface IOtpVerification extends mongoose.Document {
  owner: mongoose.Types.ObjectId;
  otpToken: string;
  createdAt: Date;
  compareToken(token: string): Promise<boolean>;
}

const otpVerificationSchema = new mongoose.Schema<IOtpVerification>({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  otpToken: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    expires: 3600,
    default: Date.now(),
  },
});

otpVerificationSchema.pre('save', async function () {
  if (this.isModified('otpToken')) {
    const hashedOTP = await bcrypt.hash(this.otpToken, Number(process.env.SALT));
    this.otpToken = hashedOTP;
  }
});

otpVerificationSchema.methods.compareToken = async function (token: string) {
  return bcrypt.compare(token, this.otpToken);
};

export const OtpVerification =
  (mongoose.models.OtpVerification as mongoose.Model<IOtpVerification>) ||
  mongoose.model<IOtpVerification>('OtpVerification', otpVerificationSchema);
