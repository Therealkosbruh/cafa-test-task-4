import { NextResponse } from 'next/server';
import { SCIENTIFIC_SOURCES } from '@/entities/animal/data/sources';
import { SPECIES_CATALOG } from '@/entities/animal/data/speciesCatalog';

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    species: SPECIES_CATALOG,
    sourcesCount: SCIENTIFIC_SOURCES.length,
  });
}
