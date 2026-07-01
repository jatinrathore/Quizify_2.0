import mongoose from 'mongoose';
import Joi from 'joi';

export interface ISubmitQuestion extends mongoose.Document {
  owner: mongoose.Types.ObjectId;
  questionTitle: string;
  options: string[];
  answer: string;
  topicName: string;
  difficultyLevel: string;
}

const submitQuestionsSchema = new mongoose.Schema<ISubmitQuestion>({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  questionTitle: {
    type: String,
    required: true,
    trim: true,
    minlength: 15,
    maxlength: 1000,
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function (arr: string[]) {
        return arr.length === 4;
      },
      message: 'Options must have exactly 4 elements!',
    },
  },
  answer: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 500,
  },
  topicName: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 50,
  },
  difficultyLevel: {
    type: String,
    required: true,
    trim: true,
    minlength: 4,
    maxlength: 50,
  },
});

export const SubmitQuestions =
  (mongoose.models['Submit Questions'] as mongoose.Model<ISubmitQuestion>) ||
  mongoose.model<ISubmitQuestion>('Submit Questions', submitQuestionsSchema);

export function validateSubmittedQuestionsSchema(schema: unknown) {
  const validatorSchema = Joi.object({
    owner: Joi.string().required(),
    questionTitle: Joi.string().required().min(15).max(1000),
    options: Joi.array().items(Joi.string()).required().min(4).max(4),
    answer: Joi.string().required().min(1).max(500),
    topicName: Joi.string().required().min(1).max(50),
    difficultyLevel: Joi.string().required().min(4).max(50),
  });
  return validatorSchema.validate(schema);
}
