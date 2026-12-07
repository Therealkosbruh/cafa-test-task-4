import { SPECIES_BY_ID } from '@/entities/animal/data/speciesCatalog';
import type {
  AcousticMetrics,
  InterpretationRequest,
  SpeciesId,
} from '@/entities/animal/model/types';
import { sanitizePlainText } from '@/shared/lib/sanitizeText';

const MAX_TEXT_LENGTH = 1000;
const VALID_SPECIES_IDS: ReadonlySet<string> = new Set(['cat', 'dog', 'dolphin', 'raven']);

type FieldValidator = (value: unknown) => boolean;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function createObjectValidator<T extends object>(
  schema: Record<keyof T, FieldValidator>
): (value: unknown) => value is T {
  const entries = Object.entries(schema) as Array<[string, FieldValidator]>;
  return (value: unknown): value is T => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }
    const candidate = value as Record<string, unknown>;
    return entries.every(([key, validate]) => validate(candidate[key]));
  };
}

const isAcousticMetrics = createObjectValidator<AcousticMetrics>({
  dominantFrequencyHz: isFiniteNumber,
  durationMs: isFiniteNumber,
  rmsAmplitude: isFiniteNumber,
  isRhythmic: isBoolean,
  sourceName: isString,
});

function isSpeciesId(value: unknown): value is SpeciesId {
  return typeof value === 'string' && VALID_SPECIES_IDS.has(value);
}

function isRecordOfNumbers(value: unknown): value is Record<string, number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every(isFiniteNumber);
}

export type ParseInterpretResult =
  | { ok: true; data: InterpretationRequest }
  | { ok: false; error: string };

export function parseInterpretRequest(body: unknown): ParseInterpretResult {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Ожидается JSON-объект.' };
  }

  const payload = body as Record<string, unknown>;

  if (!isSpeciesId(payload.speciesId) || !SPECIES_BY_ID.has(payload.speciesId)) {
    return { ok: false, error: 'Указан неподдерживаемый вид животного.' };
  }

  const rawText = isString(payload.rawText)
    ? sanitizePlainText(payload.rawText, MAX_TEXT_LENGTH)
    : '';
  const selectedFeatureIds = Array.isArray(payload.selectedFeatureIds)
    ? payload.selectedFeatureIds.filter((item): item is string => isString(item)).slice(0, 20)
    : [];
  const contextId = isString(payload.contextId) ? payload.contextId.slice(0, 64) : '';
  const adaptationDeltas = isRecordOfNumbers(payload.adaptationDeltas)
    ? payload.adaptationDeltas
    : {};
  const acousticMetrics = isAcousticMetrics(payload.acousticMetrics)
    ? payload.acousticMetrics
    : undefined;

  return {
    ok: true,
    data: {
      speciesId: payload.speciesId,
      rawText,
      selectedFeatureIds,
      contextId,
      acousticMetrics,
      adaptationDeltas,
    },
  };
}
