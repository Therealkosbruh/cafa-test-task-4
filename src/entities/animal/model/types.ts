export type SpeciesId = 'cat' | 'dog' | 'dolphin' | 'raven';

export type SignalModality = 'vocal' | 'visual' | 'posture' | 'tactile' | 'acoustic';

export type EvidenceGrade = 'high' | 'moderate' | 'preliminary';

export interface ScientificSource {
  id: string;
  title: string;
  authors: string;
  year: number;
  journal: string;
  doi: string;
  url: string;
  species: SpeciesId[];
  evidenceGrade: EvidenceGrade;
  summary: string;
  limitations: string;
}

export interface SignalFeatureOption {
  id: string;
  label: string;
  modality: SignalModality;
  keywords: string[];
  acousticHint?: {
    minPitchHz?: number;
    maxPitchHz?: number;
    minDurationMs?: number;
    maxDurationMs?: number;
    rhythmic?: boolean;
  };
}

export interface ContextOption {
  id: string;
  label: string;
  description: string;
  keywords: string[];
}

export interface SpeciesProfile {
  id: SpeciesId;
  commonName: string;
  scientificName: string;
  shortDescription: string;
  communicationNote: string;
  features: SignalFeatureOption[];
  contexts: ContextOption[];
  examplePrompts: Array<{
    label: string;
    text: string;
    contextId: string;
    featureIds: string[];
  }>;
}

export interface AlternativeExplanation {
  title: string;
  explanation: string;
  whenLikely: string;
  sourceIds: string[];
}

export interface InterpretationRule {
  id: string;
  speciesId: SpeciesId;
  title: string;
  humanTranslation: string;
  explanation: string;
  requiredAnyFeatures: string[];
  supportingFeatures: string[];
  preferredContexts: string[];
  conflictingContexts: string[];
  baseWeight: number;
  evidenceGrade: EvidenceGrade;
  sourceIds: string[];
  alternatives: AlternativeExplanation[];
  speciesSpecificNote: string;
}

export interface AcousticMetrics {
  dominantFrequencyHz: number;
  durationMs: number;
  rmsAmplitude: number;
  isRhythmic: boolean;
  sourceName: string;
}

export interface AdaptationDeltaEntry {
  ruleId: string;
  speciesId: SpeciesId;
  delta: number;
  feedbackCount: number;
  lastUpdatedAt: string;
}

export interface AdaptationLogItem {
  id: string;
  timestamp: string;
  ruleId: string;
  ruleTitle: string;
  speciesId: SpeciesId;
  action: 'confirm' | 'dispute' | 'verified_note';
  previousDelta: number;
  newDelta: number;
  rationale: string;
  referenceDoi?: string;
}

export interface UserVerifiedNote {
  id: string;
  speciesId: SpeciesId;
  ruleId: string;
  note: string;
  doi?: string;
  createdAt: string;
}

export interface InterpretationRequest {
  speciesId: SpeciesId;
  rawText: string;
  selectedFeatureIds: string[];
  contextId: string;
  acousticMetrics?: AcousticMetrics;
  adaptationDeltas: Record<string, number>;
}

export interface ConfidenceBreakdown {
  featureMatchScore: number;
  contextModifier: number;
  evidenceFactor: number;
  adaptationDelta: number;
  rawTotal: number;
  finalPercent: number;
  formulaDescription: string;
  interpretationMeaning: string;
}

export interface RankedInterpretation {
  ruleId: string;
  title: string;
  humanTranslation: string;
  explanation: string;
  speciesSpecificNote: string;
  matchedFeatureIds: string[];
  matchedFeatureLabels: string[];
  contextEffect: 'supports' | 'neutral' | 'conflicts';
  evidenceGrade: EvidenceGrade;
  confidence: ConfidenceBreakdown;
  sources: ScientificSource[];
  alternatives: AlternativeExplanation[];
}

export interface InterpretationResult {
  status: 'ok' | 'insufficient_data';
  species: {
    id: SpeciesId;
    commonName: string;
    scientificName: string;
  };
  inputSummary: {
    rawText: string;
    extractedFeatureIds: string[];
    extractedFeatureLabels: string[];
    selectedContextLabel: string;
    acousticSummary?: string;
  };
  primary?: RankedInterpretation;
  secondaryMatches: RankedInterpretation[];
  insufficientDataReason?: string;
  missingDataHints: string[];
  crossSpeciesWarning?: string;
  evaluatedRulesCount: number;
}

export interface VerifiedSourceMetadata {
  doi: string;
  verified: boolean;
  provider: 'crossref' | 'openalex' | 'fallback';
  title?: string;
  publishedYear?: number;
  citationCount?: number;
  publisher?: string;
  checkedAt: string;
  errorMessage?: string;
}
