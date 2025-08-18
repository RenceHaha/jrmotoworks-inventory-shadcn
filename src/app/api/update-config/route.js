import { updateConfig } from '@/lib/config';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { key, value } = await request.json();

    if (typeof key !== 'string') {
      return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
    }

    updateConfig(key, value);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}
