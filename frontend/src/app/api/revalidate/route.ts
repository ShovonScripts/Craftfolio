import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-revalidate-secret');
  const expected = process.env.REVALIDATE_SECRET;

  if (!expected || secret !== expected) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let tags: string[] = ['portfolio'];
  try {
    const body = (await request.json()) as { tags?: unknown };
    if (Array.isArray(body.tags)) {
      const valid = body.tags.filter((t): t is string => typeof t === 'string');
      if (valid.length > 0) {
        tags = valid;
      }
    }
  } catch {
    // Default to ['portfolio']
  }

  for (const tag of tags) {
    revalidateTag(tag);
  }
  revalidatePath('/');
  revalidatePath('/work');

  return NextResponse.json({ revalidated: true, tags });
}
