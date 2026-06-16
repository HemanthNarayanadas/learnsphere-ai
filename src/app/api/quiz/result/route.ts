import { NextResponse } from 'next/server';
import { getQuiz, saveResult, saveRecommendations, Recommendation } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { quizId, score, totalQuestions, durationSeconds } = await request.json();

    if (!quizId || score === undefined || !totalQuestions) {
      return NextResponse.json({ error: 'Quiz ID, score, and total questions are required' }, { status: 400 });
    }

    const quiz = await getQuiz(quizId);
    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const resultId = 'res_' + Math.random().toString(36).substring(2, 11);
    
    await saveResult({
      id: resultId,
      quizId,
      documentId: quiz.documentId,
      documentName: quiz.documentName,
      score,
      totalQuestions,
      durationSeconds,
      createdAt: new Date().toISOString(),
    });

    // Proactively generate study recommendations if score is less than 85%
    const scorePercentage = (score / totalQuestions) * 100;
    if (scorePercentage < 85) {
      const recId = 'rec_' + Math.random().toString(36).substring(2, 11);
      const newRec: Recommendation = {
        id: recId,
        topic: `Concept review from: ${quiz.title}`,
        reason: `Your score of ${Math.round(scorePercentage)}% in the quiz indicates some areas need revision. Re-read the source text and use the chat module to ask questions.`,
        priority: scorePercentage < 50 ? 'high' : 'medium',
        documentId: quiz.documentId,
        documentName: quiz.documentName,
        status: 'pending',
      };
      await saveRecommendations([newRec]);
    }

    return NextResponse.json({ success: true, scorePercentage });
  } catch (error: any) {
    console.error('Quiz Result API Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit quiz result' }, { status: 500 });
  }
}
