import { NextResponse } from 'next/server';
import { getDocument, saveQuiz } from '@/lib/db';
import { generateStructuredJSON } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { documentId, count = 5, types = ['mcq', 'true-false', 'short'] } = await request.json();

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 });
    }

    const doc = await getDocument(documentId);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Use a subset of the document text to generate the quiz (approx 12k chars)
    const textForQuiz = doc.text.slice(0, 12000);

    const systemInstruction = `You are an expert academic assessment generator. 
Analyze the provided document text and generate a structured JSON object for a quiz.
The JSON object MUST match this structure:
{
  "title": "A descriptive title for the quiz based on the content",
  "questions": [
    {
      "id": "q_[unique_short_id]",
      "question": "The question text",
      "type": "mcq" | "true-false" | "short",
      "options": ["Option A", "Option B", "Option C", "Option D"], // Only include for 'mcq' or 'true-false' types
      "answer": "The exact correct answer (must match one of the options for mcq/true-false)",
      "explanation": "Detailed explanation of why this answer is correct and referencing the material"
    }
  ]
}

Guidelines:
1. Generate exactly ${count} questions.
2. Distribute the question types among these: ${types.join(', ')}.
3. Ensure questions test core understanding, critical facts, and application of knowledge.
4. Distractors in MCQs should be plausible but clearly incorrect.
5. Short-answer questions should have brief, clear correct answers (1-4 words).
6. Return ONLY the JSON object. Do not include markdown formatting or backticks.`;

    const prompt = `Generate a ${count}-question quiz from the following document:
---
Document Title: ${doc.name}
Content:
${textForQuiz}
---`;

    interface QuizPayload {
      title: string;
      questions: {
        id: string;
        question: string;
        type: 'mcq' | 'true-false' | 'short';
        options?: string[];
        answer: string;
        explanation: string;
      }[];
    }

    const quizData = await generateStructuredJSON<QuizPayload>(prompt, systemInstruction);

    const quizId = 'quiz_' + Math.random().toString(36).substring(2, 11);
    const newQuiz = {
      id: quizId,
      documentId: doc.id,
      documentName: doc.name,
      title: quizData.title,
      questions: quizData.questions,
      createdAt: new Date().toISOString(),
    };

    await saveQuiz(newQuiz);

    return NextResponse.json(newQuiz);
  } catch (error: any) {
    console.error('Quiz Generation API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}
