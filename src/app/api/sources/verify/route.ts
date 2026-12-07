import { NextResponse } from 'next/server';
import {
  isValidDoi,
  verifySourceByDoi,
} from '@/features/source-verification/lib/verifySourceService';

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const doi = searchParams.get('doi')?.trim() ?? '';

  if (!isValidDoi(doi)) {
    return NextResponse.json(
      { error: 'Некорректный формат DOI. Ожидается формат 10.xxxx/...' },
      { status: 400 }
    );
  }

  const metadata = await verifySourceByDoi(doi);
  return NextResponse.json(metadata);
}
