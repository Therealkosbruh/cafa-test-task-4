'use client';

import type { AcousticMetrics, SpeciesProfile } from '@/entities/animal/model/types';
import type { Dictionary } from '@/shared/lib/i18n';
import { BackIcon } from '@/shared/ui/BackIcon';
import { SignalComposer } from '@/widgets/signal-composer/ui/SignalComposer';
import styles from '@/widgets/translator-workspace/ui/TranslatorWorkspace.module.scss';

interface SignalFormStepProps {
  species: SpeciesProfile;
  dict: Dictionary;
  rawText: string;
  selectedFeatureIds: string[];
  contextId: string;
  acousticMetrics?: AcousticMetrics;
  isSubmitting: boolean;
  onBack: () => void;
  onRawTextChange: (value: string) => void;
  onToggleFeature: (featureId: string) => void;
  onContextChange: (contextId: string) => void;
  onAcousticChange: (metrics: AcousticMetrics | undefined) => void;
  onApplyExample: (example: { text: string; contextId: string; featureIds: string[] }) => void;
  onSubmit: () => void;
}

export function SignalFormStep({
  species,
  dict,
  rawText,
  selectedFeatureIds,
  contextId,
  acousticMetrics,
  isSubmitting,
  onBack,
  onRawTextChange,
  onToggleFeature,
  onContextChange,
  onAcousticChange,
  onApplyExample,
  onSubmit,
}: SignalFormStepProps) {
  return (
    <section className={styles.stepWrap}>
      <div className={styles.navRow}>
        <button type="button" className={styles.backBtn} onClick={onBack}>
          <BackIcon />
          {dict.steps.backToSpecies}
        </button>
      </div>

      <SignalComposer
        species={species}
        dict={dict}
        rawText={rawText}
        selectedFeatureIds={selectedFeatureIds}
        contextId={contextId}
        acousticMetrics={acousticMetrics}
        isSubmitting={isSubmitting}
        onRawTextChange={onRawTextChange}
        onToggleFeature={onToggleFeature}
        onContextChange={onContextChange}
        onAcousticChange={onAcousticChange}
        onApplyExample={onApplyExample}
        onSubmit={onSubmit}
      />
    </section>
  );
}
