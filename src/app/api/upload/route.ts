import { NextResponse } from 'next/server';
import { saveDocument } from '@/lib/db';
import { chunkText, embedChunks } from '@/lib/vectorStore';

export async function POST(request: Request) {
  try {
    const { name, size, text } = await request.json();

    if (!name || !text) {
      return NextResponse.json(
        { error: 'Document name and text are required' },
        { status: 400 }
      );
    }

    const docId = 'doc_' + Math.random().toString(36).substring(2, 11);
    
    // Chunk and embed text
    const textChunks = chunkText(text);
    const embeddedChunks = await embedChunks(textChunks);

    await saveDocument({
      id: docId,
      name,
      size,
      text,
      chunks: embeddedChunks,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, docId });
  } catch (error: any) {
    console.error('Upload API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process document upload' },
      { status: 500 }
    );
  }
}
