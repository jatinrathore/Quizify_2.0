import mongoose from 'mongoose';

export interface IQuestion extends mongoose.Document {
  questionId: string;
  questionTitle: string;
  options: string[];
  answer: string;
  points: number;
  topicName: string;
  difficultyLevel: string;
}

const questionSchema = new mongoose.Schema<IQuestion>({
  questionId: {
    type: String,
    required: true,
    trim: true,
    minlength: 4,
    maxlength: 50,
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
  points: {
    type: Number,
    required: true,
    min: 1,
    max: 4,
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

export const Questions =
  (mongoose.models.Questions as mongoose.Model<IQuestion>) ||
  mongoose.model<IQuestion>('Questions', questionSchema);
