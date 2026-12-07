'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { SPECIES_BY_ID, SPECIES_CATALOG } from '@/entities/animal/data/speciesCatalog';
import type { AcousticMetrics, SpeciesId } from '@/entities/animal/model/types';
import { useInterpretMutation } from '@/entities/interpretation/api/useInterpretMutation';
import { useAdaptationStore } from '@/features/feedback-adaptation/model/useAdaptationStore';
import { getDictionary, type Locale } from '@/shared/lib/i18n';
import { PageLayout } from '@/shared/ui/PageLayout';
import { AppFooter } from '@/widgets/footer/ui/AppFooter';
import { AppHeader } from '@/widgets/header/ui/AppHeader';
import { ResultStep } from '@/widgets/translator-workspace/ui/ResultStep';
import { SelectSpeciesStep } from '@/widgets/translator-workspace/ui/SelectSpeciesStep';
import { SignalFormStep } from '@/widgets/translator-workspace/ui/SignalFormStep';

type FlowStep = 'select' | 'form' | 'result';

export function TranslatorWorkspace() {
  const [locale, setLocale] = useState<Locale>('ru');
  const [step, setStep] = useState<FlowStep>('select');
  const [speciesId, setSpeciesId] = useState<SpeciesId>('cat');
  const [rawText, setRawText] = useState('');
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<string[]>([]);
  const [contextId, setContextId] = useState<string>('cat_ctx_unknown');
  const [acousticMetrics, setAcousticMetrics] = useState<AcousticMetrics | undefined>(undefined);

  const interpretMutation = useInterpretMutation();
  const dict = getDictionary(locale);
  const currentSpecies = SPECIES_BY_ID.get(speciesId) ?? SPECIES_CATALOG[0]!;

  useEffect(() => {
    const speciesName = dict.species[speciesId].name;
    const titleByStep: Record<FlowStep, string> = {
      select: `${dict.app.brand} — ${dict.app.title}`,
      form: `${speciesName} — ${dict.app.brand}`,
      result: `${dict.result.title}: ${speciesName} — ${dict.app.brand}`,
    };
    document.title = titleByStep[step];
  }, [step, speciesId, dict]);

  const runInterpretation = useCallback(
    (overrides?: {
      speciesId?: SpeciesId;
      rawText?: string;
      selectedFeatureIds?: string[];
      contextId?: string;
      acousticMetrics?: AcousticMetrics;
    }) => {
      const storeDeltas = useAdaptationStore.getState().deltas;
      const flatDeltas: Record<string, number> = {};
      for (const [ruleId, entry] of Object.entries(storeDeltas)) {
        flatDeltas[ruleId] = entry.delta;
      }

      interpretMutation.mutate(
        {
          speciesId: overrides?.speciesId ?? speciesId,
          rawText: overrides?.rawText ?? rawText,
          selectedFeatureIds: overrides?.selectedFeatureIds ?? selectedFeatureIds,
          contextId: overrides?.contextId ?? contextId,
          acousticMetrics: overrides?.acousticMetrics ?? acousticMetrics,
          adaptationDeltas: flatDeltas,
        },
        {
          onSuccess: () => setStep('result'),
          onError: () => setStep('result'),
        }
      );
    },
    [speciesId, rawText, selectedFeatureIds, contextId, acousticMetrics, interpretMutation]
  );

  function handleSelectSpecies(nextId: SpeciesId): void {
    const nextSpecies = SPECIES_BY_ID.get(nextId);
    const defaultCtx =
      nextSpecies?.contexts.find((c) => c.id.endsWith('_unknown'))?.id ??
      nextSpecies?.contexts[0]?.id ??
      '';
    setSpeciesId(nextId);
    setRawText('');
    setSelectedFeatureIds([]);
    setContextId(defaultCtx);
    setAcousticMetrics(undefined);
    interpretMutation.reset();
    setStep('form');
  }

  function handleToggleFeature(featureId: string): void {
    setSelectedFeatureIds((prev) =>
      prev.includes(featureId) ? prev.filter((id) => id !== featureId) : [...prev, featureId]
    );
  }

  function handleApplyExample(example: {
    text: string;
    contextId: string;
    featureIds: string[];
  }): void {
    setRawText(example.text);
    setContextId(example.contextId);
    setSelectedFeatureIds(example.featureIds);
  }

  function handleRecomputeAfterAdaptation(): void {
    if (interpretMutation.data) {
      runInterpretation();
    }
  }

  const stepRenderers: Record<FlowStep, () => ReactNode> = {
    select: () => (
      <SelectSpeciesStep
        speciesList={SPECIES_CATALOG}
        dict={dict}
        onSelect={handleSelectSpecies}
      />
    ),
    form: () => (
      <SignalFormStep
        species={currentSpecies}
        dict={dict}
        rawText={rawText}
        selectedFeatureIds={selectedFeatureIds}
        contextId={contextId}
        acousticMetrics={acousticMetrics}
        isSubmitting={interpretMutation.isPending}
        onBack={() => setStep('select')}
        onRawTextChange={setRawText}
        onToggleFeature={handleToggleFeature}
        onContextChange={setContextId}
        onAcousticChange={setAcousticMetrics}
        onApplyExample={handleApplyExample}
        onSubmit={() => runInterpretation()}
      />
    ),
    result: () => (
      <ResultStep
        dict={dict}
        result={interpretMutation.data}
        isLoading={interpretMutation.isPending}
        errorMessage={interpretMutation.error?.message}
        onBackToForm={() => setStep('form')}
        onChangeSpecies={() => setStep('select')}
        onAdapted={handleRecomputeAfterAdaptation}
      />
    ),
  };

  return (
    <PageLayout
      header={
        <AppHeader
          brand={dict.app.brand}
          locale={locale}
          onLocaleChange={setLocale}
          onLogoClick={() => setStep('select')}
        />
      }
      footer={<AppFooter />}
    >
      {stepRenderers[step]()}
    </PageLayout>
  );
}
