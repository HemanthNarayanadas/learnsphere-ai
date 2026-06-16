import { NextResponse } from 'next/server';
import { getDocument, saveDocument } from '@/lib/db';
import { generateStructuredJSON } from '@/lib/gemini';

interface SummaryPayload {
  summary: string;
  keyConcepts: { concept: string; explanation: string }[];
  studyCards: { front: string; back: string }[];
}

export async function POST(request: Request) {
  try {
    const { documentId } = await request.json();

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 });
    }

    const doc = await getDocument(documentId);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Check if summary is already cached
    if (doc.summary && doc.keyConcepts && doc.studyCards) {
      return NextResponse.json({
        summary: doc.summary,
        keyConcepts: doc.keyConcepts,
        studyCards: doc.studyCards,
      });
    }

    // Take the first 15,000 characters of the document text (or chunks) to summarize, keeping it within safety limits
    const textToSummarize = doc.text.slice(0, 15000);

    const systemInstruction = `You are a curriculum designer and summary generator. 
Analyze the provided document text and generate a structured JSON object containing:
1. "summary": A clear, concise overview of the document (2-3 paragraphs).
2. "keyConcepts": An array of objects, each containing:
   - "concept": Name of the concept or key term.
   - "explanation": Brief explanation/definition of the concept based on the document.
3. "studyCards": An array of 5-8 cards for active-recall studying, each containing:
   - "front": A prompt or question.
   - "back": The concise answer or definition.

Return ONLY a valid JSON object matching this structure. Do not surround with markdown backticks or include other text.`;

    const prompt = `Generate a summary, key concepts, and study cards for the following document text:
---
Document Title: ${doc.name}
Content:
${textToSummarize}
---`;

    const summaryDetails = await generateStructuredJSON<SummaryPayload>(prompt, systemInstruction);

    // Save and cache results in the database
    doc.summary = summaryDetails.summary;
    doc.keyConcepts = summaryDetails.keyConcepts;
    doc.studyCards = summaryDetails.studyCards;
    
    await saveDocument(doc);

    return NextResponse.json(summaryDetails);
  } catch (error: any) {
    console.error('Summarize API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate summary' },
      { status: 500 }
    );
  }
}
