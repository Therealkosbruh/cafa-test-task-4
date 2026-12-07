import { NextResponse } from 'next/server';
import { interpretAnimalSignal } from '@/entities/animal/lib/interpretSignal';
import { parseInterpretRequest } from '@/entities/interpretation/lib/validateInterpretRequest';

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON в теле запроса.' }, { status: 400 });
  }

  const parsed = parseInterpretRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const result = interpretAnimalSignal(parsed.data);
  return NextResponse.json(result);
}
