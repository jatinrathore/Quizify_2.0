import { NextRequest, NextResponse } from 'next/server';
import connectDb from '@/lib/db';
import { Questions } from '@/models/questions';
import { authenticateRequest } from '@/lib/authMiddleware';

// GET /api/questions
export async function GET(req: NextRequest) {
  try {
    await connectDb();

    // Authenticate
    authenticateRequest(req);

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const topicName = searchParams.get('topicName');
    const skip = (page - 1) * pageSize;

    const query: Record<string, string> = {};
    if (topicName) {
      query.topicName = topicName;
    }

    const totalQuestions = await Questions.countDocuments(query);
    const totalPages = Math.ceil(totalQuestions / pageSize);
    const questions = await Questions.find(query).skip(skip).limit(pageSize);

    if (!questions) {
      return NextResponse.json('Unable to fetch data from server!', { status: 404 });
    }

    return NextResponse.json({ questions, totalPages }, { status: 200 });
  } catch (error: unknown) {
    if ((error as Error).message?.startsWith('Access Denied')) {
      return NextResponse.json((error as Error).message, { status: 401 });
    }
    console.log((error as Error).message);
    return NextResponse.json('Internal Server Error', { status: 500 });
  }
}
