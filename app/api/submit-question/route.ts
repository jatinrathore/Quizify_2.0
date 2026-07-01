import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { SubmitQuestions, validateSubmittedQuestionsSchema } from '@/models/submitQuestion';

// POST /api/submit-question
export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const body = await req.json();
    const { error } = validateSubmittedQuestionsSchema(body);
    if (error) {
      return NextResponse.json({ message: error.details[0].message }, { status: 400 });
    }

    const alreadyInDB = await SubmitQuestions.find({ questionTitle: body.questionTitle });
    if (alreadyInDB && alreadyInDB.length > 0) {
      return NextResponse.json({ message: 'This question has already been submitted.' }, { status: 409 });
    }

    const question = new SubmitQuestions({
      owner: body.owner,
      questionTitle: body.questionTitle,
      answer: body.answer,
      options: body.options,
      topicName: body.topicName,
      difficultyLevel: body.difficultyLevel,
    });

    await question.save();

    return NextResponse.json(
      { message: 'Question Submitted Successfully!', response: { status: 200 } },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    );
  }
}
