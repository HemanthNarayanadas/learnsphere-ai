import { NextResponse } from 'next/server';
import { getDocument, updateProgressTime } from '@/lib/db';
import { querySimilarity } from '@/lib/vectorStore';
import { generateText } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const { documentId, messages } = await request.json();

    if (!documentId || !messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Document ID and messages array are required' },
        { status: 400 }
      );
    }

    const doc = await getDocument(documentId);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const userMessages = messages.filter(m => m.role === 'user');
    const latestUserMessage = userMessages[userMessages.length - 1]?.content || '';

    // If there are no chunks, fallback to general context
    let sources: { text: string; pageNumber: number; score: number }[] = [];
    if (doc.chunks && doc.chunks.length > 0) {
      sources = await querySimilarity(latestUserMessage, doc.chunks, 4);
    }

    const contextText = sources.map((s, idx) => 
      `[Source ${idx + 1}, Page ${s.pageNumber}]:\n${s.text}`
    ).join('\n\n');

    const systemInstruction = `You are a personalized AI study assistant for LearnSphere AI. 
Analyze the provided document segments to answer the student's question accurately.
Guidelines:
1. Ground your answers strictly in the provided context segments. Do not make up facts outside the context.
2. If the context does not contain the answer, state that you cannot find it in the uploaded materials, but offer a general, helpful educational explanation based on the topic.
3. For every claim you make that comes from a context segment, cite the source. Use the format: "[Source X, Page Y]" corresponding to the segment headers. Place citations at the end of sentences.
4. Keep explanations clear, well-structured (using markdown, bold text, lists), and easy for a student to study.

Context segments:
${contextText || 'No specific segments found. Provide general study assistance for this topic.'}`;

    // Get chat history for context (exclude system messages)
    const promptHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
    const responseText = await generateText(promptHistory, systemInstruction);

    // Update study time: add 2 minutes for a chat interaction
    await updateProgressTime(2);

    return NextResponse.json({
      response: responseText,
      sources: sources.map(({ text, pageNumber }) => ({ text, pageNumber }))
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate chat response' },
      { status: 500 }
    );
  }
}
