import { NextResponse } from 'next/server';
import { getDocuments, deleteDocument } from '@/lib/db';

export async function GET() {
  try {
    const docs = await getDocuments();
    // Return document list without heavy fields like raw text and chunks
    const lightDocs = docs.map(({ text, chunks, ...rest }) => rest);
    return NextResponse.json(lightDocs);
  } catch (error: any) {
    console.error('Get Documents API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 });
    }

    await deleteDocument(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete Document API Error:', error);
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}
