import { NextResponse } from 'next/server';
import { getRecommendations, updateRecommendationStatus } from '@/lib/db';

export async function GET() {
  try {
    const recs = await getRecommendations();
    return NextResponse.json(recs);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch recommendations' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ error: 'ID and status are required' }, { status: 400 });
    }

    await updateRecommendationStatus(id, status);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update recommendation' }, { status: 500 });
  }
}
