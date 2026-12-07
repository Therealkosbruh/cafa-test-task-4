import { INTERPRETATION_RULES } from '@/entities/animal/data/rules';
import { SOURCES_BY_ID } from '@/entities/animal/data/sources';
import { SPECIES_BY_ID, SPECIES_CATALOG } from '@/entities/animal/data/speciesCatalog';
import type {
  AcousticMetrics,
  ConfidenceBreakdown,
  EvidenceGrade,
  InterpretationRequest,
  InterpretationResult,
  InterpretationRule,
  RankedInterpretation,
  ScientificSource,
  SpeciesProfile,
} from '@/entities/animal/model/types';
import { matchesAnyKeyword, normalizeSignalText } from '@/shared/lib/textNormalizer';

export const MAX_ADAPTATION_DELTA = 0.15;
export const MIN_CONFIDENCE_THRESHOLD = 32;

const EVIDENCE_MULTIPLIER: Record<EvidenceGrade, number> = {
  high: 1.0,
  moderate: 0.9,
  preliminary: 0.78,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function extractFeaturesFromAcoustic(
  species: SpeciesProfile,
  acoustic?: AcousticMetrics
): string[] {
  if (!acoustic) {
    return [];
  }
  const matched: string[] = [];
  for (const feature of species.features) {
    const hint = feature.acousticHint;
    if (!hint) {
      continue;
    }
    const pitchOk =
      (hint.minPitchHz === undefined || acoustic.dominantFrequencyHz >= hint.minPitchHz) &&
      (hint.maxPitchHz === undefined || acoustic.dominantFrequencyHz <= hint.maxPitchHz);
    const durationOk =
      (hint.minDurationMs === undefined || acoustic.durationMs >= hint.minDurationMs) &&
      (hint.maxDurationMs === undefined || acoustic.durationMs <= hint.maxDurationMs);
    const rhythmOk = hint.rhythmic === undefined || hint.rhythmic === acoustic.isRhythmic;

    if (pitchOk && durationOk && rhythmOk) {
      matched.push(feature.id);
    }
  }
  return matched;
}

function detectCrossSpeciesMismatch(
  selectedSpecies: SpeciesProfile,
  normalizedText: string
): string | undefined {
  if (!normalizedText) {
    return undefined;
  }
  const otherMatches: string[] = [];
  for (const species of SPECIES_CATALOG) {
    if (species.id === selectedSpecies.id) {
      continue;
    }
    const hasMatch = species.features.some((feature) =>
      matchesAnyKeyword(normalizedText, feature.keywords)
    );
    if (hasMatch) {
      otherMatches.push(species.commonName);
    }
  }
  if (otherMatches.length === 0) {
    return undefined;
  }
  return `В описании обнаружены признаки, характерные для других видов (${otherMatches.join(', ')}), но сейчас выбран вид «${selectedSpecies.commonName}». Правила другого вида не применяются.`;
}

function resolveSources(sourceIds: readonly string[]): ScientificSource[] {
  const resolved: ScientificSource[] = [];
  for (const id of sourceIds) {
    const source = SOURCES_BY_ID.get(id);
    if (source) {
      resolved.push(source);
    }
  }
  return resolved;
}

function evaluateRule(
  rule: InterpretationRule,
  species: SpeciesProfile,
  activeFeatureIds: ReadonlySet<string>,
  contextId: string,
  adaptationDeltas: Record<string, number>
): RankedInterpretation | null {
  const matchedRequired = rule.requiredAnyFeatures.filter((id) => activeFeatureIds.has(id));
  if (matchedRequired.length === 0) {
    return null;
  }

  const matchedSupporting = rule.supportingFeatures.filter(
    (id) => activeFeatureIds.has(id) && !matchedRequired.includes(id)
  );
  const allMatchedIds = Array.from(new Set([...matchedRequired, ...matchedSupporting]));

  const featureMap = new Map(species.features.map((f) => [f.id, f.label]));
  const matchedFeatureLabels = allMatchedIds
    .map((id) => featureMap.get(id))
    .filter((label): label is string => Boolean(label));

  const supportBonus = Math.min(0.14, matchedSupporting.length * 0.07);
  const featureMatchScore = clamp(rule.baseWeight + supportBonus, 0, 0.92);

  let contextModifier = 0.92;
  let contextEffect: 'supports' | 'neutral' | 'conflicts' = 'neutral';
  if (rule.preferredContexts.includes(contextId)) {
    contextModifier = 1.08;
    contextEffect = 'supports';
  } else if (rule.conflictingContexts.includes(contextId)) {
    contextModifier = 0.72;
    contextEffect = 'conflicts';
  }

  const evidenceFactor = EVIDENCE_MULTIPLIER[rule.evidenceGrade];
  const rawDelta = adaptationDeltas[rule.id] ?? 0;
  const adaptationDelta = clamp(rawDelta, -MAX_ADAPTATION_DELTA, MAX_ADAPTATION_DELTA);

  const rawTotal = featureMatchScore * contextModifier * evidenceFactor + adaptationDelta;
  const finalPercent = Math.round(clamp(rawTotal, 0.05, 0.95) * 100);

  const confidence: ConfidenceBreakdown = {
    featureMatchScore: Number(featureMatchScore.toFixed(2)),
    contextModifier: Number(contextModifier.toFixed(2)),
    evidenceFactor: Number(evidenceFactor.toFixed(2)),
    adaptationDelta: Number(adaptationDelta.toFixed(2)),
    rawTotal: Number(rawTotal.toFixed(2)),
    finalPercent,
    formulaDescription: `(${featureMatchScore.toFixed(2)} совпадение × ${contextModifier.toFixed(2)} контекст × ${evidenceFactor.toFixed(2)} доказательность) ${adaptationDelta >= 0 ? '+' : '−'} ${Math.abs(adaptationDelta).toFixed(2)} адаптация`,
    interpretationMeaning:
      'Показатель отражает степень согласованности наблюдаемого сигнала и контекста с научными правилами базы (максимум ограничен 95%, так как поведенческая трактовка всегда остаётся вероятностной гипотезой).',
  };

  return {
    ruleId: rule.id,
    title: rule.title,
    humanTranslation: rule.humanTranslation,
    explanation: rule.explanation,
    speciesSpecificNote: rule.speciesSpecificNote,
    matchedFeatureIds: allMatchedIds,
    matchedFeatureLabels,
    contextEffect,
    evidenceGrade: rule.evidenceGrade,
    confidence,
    sources: resolveSources(rule.sourceIds),
    alternatives: rule.alternatives,
  };
}

export function interpretAnimalSignal(request: InterpretationRequest): InterpretationResult {
  const species = SPECIES_BY_ID.get(request.speciesId);
  if (!species) {
    throw new Error(`Unknown speciesId: ${request.speciesId}`);
  }

  const normalizedText = normalizeSignalText(request.rawText);
  const featureIds = new Set<string>(request.selectedFeatureIds);

  for (const feature of species.features) {
    if (matchesAnyKeyword(normalizedText, feature.keywords)) {
      featureIds.add(feature.id);
    }
  }

  for (const acousticFeatureId of extractFeaturesFromAcoustic(species, request.acousticMetrics)) {
    featureIds.add(acousticFeatureId);
  }

  let effectiveContextId = request.contextId;
  if (!effectiveContextId || effectiveContextId.endsWith('_unknown')) {
    const inferredContext = species.contexts.find(
      (ctx) => ctx.keywords.length > 0 && matchesAnyKeyword(normalizedText, ctx.keywords)
    );
    if (inferredContext) {
      effectiveContextId = inferredContext.id;
    }
  }

  const contextObj = species.contexts.find((ctx) => ctx.id === effectiveContextId);
  const selectedContextLabel = contextObj?.label ?? 'Контекст не указан';

  const featureLabelMap = new Map(species.features.map((f) => [f.id, f.label]));
  const extractedFeatureIds = Array.from(featureIds);
  const extractedFeatureLabels = extractedFeatureIds
    .map((id) => featureLabelMap.get(id))
    .filter((label): label is string => Boolean(label));

  const acousticSummary = request.acousticMetrics
    ? `${Math.round(request.acousticMetrics.dominantFrequencyHz)} Гц, ${Math.round(request.acousticMetrics.durationMs)} мс, ${request.acousticMetrics.isRhythmic ? 'ритмичный' : 'неритмичный'} (${request.acousticMetrics.sourceName})`
    : undefined;

  const speciesRules = INTERPRETATION_RULES.filter((rule) => rule.speciesId === species.id);
  const crossSpeciesWarning = detectCrossSpeciesMismatch(species, normalizedText);

  const ranked = speciesRules
    .map((rule) =>
      evaluateRule(rule, species, featureIds, effectiveContextId, request.adaptationDeltas)
    )
    .filter((item): item is RankedInterpretation => item !== null)
    .sort((a, b) => b.confidence.finalPercent - a.confidence.finalPercent);

  const primary = ranked[0];

  if (!primary || primary.confidence.finalPercent < MIN_CONFIDENCE_THRESHOLD) {
    const missingDataHints: string[] = [];
    if (extractedFeatureIds.length === 0) {
      missingDataHints.push(
        `Укажите хотя бы один наблюдаемый признак для вида «${species.commonName}» (вокализация, поза, мимика или аудио).`
      );
    }
    if (!contextObj || contextObj.id.endsWith('_unknown')) {
      missingDataHints.push(
        'Добавьте контекст ситуации (например: кормление, незнакомец, игра, разделение группы) - без него многие сигналы неоднозначны.'
      );
    }
    if (crossSpeciesWarning) {
      missingDataHints.push('Проверьте, правильно ли выбран вид животного.');
    }

    return {
      status: 'insufficient_data',
      species: {
        id: species.id,
        commonName: species.commonName,
        scientificName: species.scientificName,
      },
      inputSummary: {
        rawText: request.rawText,
        extractedFeatureIds,
        extractedFeatureLabels,
        selectedContextLabel,
        acousticSummary,
      },
      secondaryMatches: [],
      insufficientDataReason:
        extractedFeatureIds.length === 0
          ? `В базе для вида «${species.commonName}» не найдено проверяемых признаков, соответствующих введённому сигналу. Приложение не подставляет случайный ответ.`
          : 'Совпадение слишком слабое для обоснованной трактовки (ниже порога достоверности 32%).',
      missingDataHints,
      crossSpeciesWarning,
      evaluatedRulesCount: speciesRules.length,
    };
  }

  return {
    status: 'ok',
    species: {
      id: species.id,
      commonName: species.commonName,
      scientificName: species.scientificName,
    },
    inputSummary: {
      rawText: request.rawText,
      extractedFeatureIds,
      extractedFeatureLabels,
      selectedContextLabel,
      acousticSummary,
    },
    primary,
    secondaryMatches: ranked.slice(1),
    missingDataHints: [],
    crossSpeciesWarning,
    evaluatedRulesCount: speciesRules.length,
  };
}
