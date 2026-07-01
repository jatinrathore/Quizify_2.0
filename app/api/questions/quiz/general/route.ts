import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { Questions } from '@/models/questions';
import { authenticateRequest } from '@/lib/authMiddleware';

// GET /api/questions/quiz/general
export async function GET(req: NextRequest) {
  try {
    await connectDb();
    authenticateRequest(req);

    const questions = await Questions.aggregate([
      { $match: { topicName: { $in: ['english', 'general knowledge', 'aptitude'] } } },
      { $sample: { size: 15 } },
    ]);

    if (!questions || questions.length === 0) {
      return NextResponse.json({ success: false, message: 'No questions found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: questions }, { status: 200 });
  } catch (error: unknown) {
    if ((error as Error).message?.startsWith('Access Denied')) {
      return NextResponse.json((error as Error).message, { status: 401 });
    }
    return NextResponse.json('Internal Server Error', { status: 500 });
  }
}
