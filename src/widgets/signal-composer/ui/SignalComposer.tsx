'use client';

import { useId, type FormEvent } from 'react';
import type { AcousticMetrics, SpeciesProfile } from '@/entities/animal/model/types';
import { AudioSignalInput } from '@/features/audio-analyzer/ui/AudioSignalInput';
import type { Dictionary } from '@/shared/lib/i18n';
import { Spinner } from '@/shared/ui/Spinner';
import styles from '@/widgets/signal-composer/ui/SignalComposer.module.scss';

interface SignalComposerProps {
  species: SpeciesProfile;
  dict: Dictionary;
  rawText: string;
  selectedFeatureIds: string[];
  contextId: string;
  acousticMetrics?: AcousticMetrics;
  isSubmitting: boolean;
  onRawTextChange: (value: string) => void;
  onToggleFeature: (featureId: string) => void;
  onContextChange: (contextId: string) => void;
  onAcousticChange: (metrics: AcousticMetrics | undefined) => void;
  onApplyExample: (example: { text: string; contextId: string; featureIds: string[] }) => void;
  onSubmit: () => void;
}

export function SignalComposer({
  species,
  dict,
  rawText,
  selectedFeatureIds,
  contextId,
  acousticMetrics,
  isSubmitting,
  onRawTextChange,
  onToggleFeature,
  onContextChange,
  onAcousticChange,
  onApplyExample,
  onSubmit,
}: SignalComposerProps) {
  const textId = useId();
  const contextSelectId = useId();

  function handleFormSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmit();
  }

  if (isSubmitting) {
    return (
      <div className={styles.card}>
        <Spinner
          title={dict.composer.loadingTitle}
          subtitle={dict.composer.loadingSubtitle}
        />
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={handleFormSubmit}>
      <h2 className={styles.sectionTitle}>
        {dict.composer.title} - {species.commonName}
      </h2>

      <p className={styles.speciesNote}>
        <strong>{dict.composer.speciesNoteLabel}</strong> {species.communicationNote}
      </p>

      <div className={styles.examples}>
        <span className={styles.examplesLabel}>{dict.composer.examplesLabel}</span>
        {species.examplePrompts.map((example) => (
          <button
            key={example.label}
            type="button"
            className={styles.exampleBtn}
            onClick={() => onApplyExample(example)}
          >
            {example.label}
          </button>
        ))}
      </div>

      <div className={styles.field}>
        <label htmlFor={textId} className={styles.label}>
          {dict.composer.descriptionLabel}
        </label>
        <textarea
          id={textId}
          className={styles.textarea}
          value={rawText}
          onChange={(e) => onRawTextChange(e.target.value)}
          placeholder={dict.composer.descriptionPlaceholder}
        />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{dict.composer.featuresLabel}</span>
        <div className={styles.chips}>
          {species.features.map((feature) => {
            const isSelected = selectedFeatureIds.includes(feature.id);
            return (
              <button
                key={feature.id}
                type="button"
                className={styles.chip}
                data-selected={isSelected}
                aria-pressed={isSelected}
                onClick={() => onToggleFeature(feature.id)}
              >
                {feature.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor={contextSelectId} className={styles.label}>
          {dict.composer.contextLabel}
        </label>
        <select
          id={contextSelectId}
          className={styles.select}
          value={contextId}
          onChange={(e) => onContextChange(e.target.value)}
        >
          {species.contexts.map((ctx) => (
            <option key={ctx.id} value={ctx.id}>
              {ctx.label}
            </option>
          ))}
        </select>
      </div>

      <AudioSignalInput dict={dict} metrics={acousticMetrics} onChange={onAcousticChange} />

      <button type="submit" className={styles.submitBtn}>
        {dict.composer.submit}
      </button>
    </form>
  );
}
