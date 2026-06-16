import { NextResponse } from 'next/server';
import { getProgress, updateProgressTime } from '@/lib/db';

export async function GET() {
  try {
    const progress = await getProgress();
    return NextResponse.json(progress);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch progress' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { minutes } = await request.json();
    if (minutes === undefined || typeof minutes !== 'number') {
      return NextResponse.json({ error: 'Minutes spent is required' }, { status: 400 });
    }

    const updated = await updateProgressTime(minutes);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update progress' }, { status: 500 });
  }
}
