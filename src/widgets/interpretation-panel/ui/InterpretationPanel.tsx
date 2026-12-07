'use client';

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Heart,
  Lightbulb,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import Image from 'next/image';
import type { InterpretationResult, SpeciesId } from '@/entities/animal/model/types';
import { FeedbackControls } from '@/features/feedback-adaptation/ui/FeedbackControls';
import { SourceBadge } from '@/features/source-verification/ui/SourceBadge';
import type { Dictionary } from '@/shared/lib/i18n';
import { ConfidenceBar } from '@/shared/ui/ConfidenceBar';
import { Spinner } from '@/shared/ui/Spinner';
import styles from '@/widgets/interpretation-panel/ui/InterpretationPanel.module.scss';

const SPECIES_ICON_MAP: Record<SpeciesId, string> = {
  cat: '/icons/cat.svg',
  dog: '/icons/dog.svg',
  dolphin: '/icons/dolphin.svg',
  raven: '/icons/raven.svg',
};

interface InterpretationPanelProps {
  dict: Dictionary;
  result?: InterpretationResult;
  isLoading: boolean;
  errorMessage?: string;
  onAdapted: () => void;
}

export function InterpretationPanel({
  dict,
  result,
  isLoading,
  errorMessage,
  onAdapted,
}: InterpretationPanelProps) {
  if (isLoading) {
    return (
      <section className={styles.panel} aria-live="polite">
        <Spinner
          title={dict.composer.loadingTitle}
          subtitle={dict.composer.loadingSubtitle}
        />
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className={styles.panel} aria-live="assertive">
        <div className={styles.errorBox}>{errorMessage}</div>
      </section>
    );
  }

  if (!result) {
    return null;
  }

  const speciesName = dict.species[result.species.id].name;

  return (
    <section className={styles.panel} aria-live="polite">
      <div className={styles.summaryBanner}>
        <div className={styles.bannerLeft}>
          <div className={styles.speciesAvatar}>
            <Image
              src={SPECIES_ICON_MAP[result.species.id]}
              alt={speciesName}
              width={36}
              height={36}
            />
          </div>
          <div>
            <div className={styles.bannerSubtitle}>{dict.result.title}</div>
            <h2 className={styles.bannerTitle}>
              {speciesName} ({result.species.scientificName})
            </h2>
          </div>
        </div>

        {result.status === 'ok' && (
          <span className={styles.statusPill}>
            <CheckCircle2 size={15} aria-hidden="true" /> Готово
          </span>
        )}
      </div>

      <div className={styles.splitGrid}>
        <div className={styles.infoBlock}>
          <div className={styles.infoHeader}>
            <Activity size={17} className={styles.infoIcon} aria-hidden="true" />
            <span>{dict.result.inputSignalLabel}</span>
          </div>
          <span>{result.inputSummary.rawText || dict.result.noText}</span>
          <span>
            <strong>{dict.result.featuresPrefix}</strong>{' '}
            {result.inputSummary.extractedFeatureLabels.length > 0
              ? result.inputSummary.extractedFeatureLabels.join(', ')
              : dict.result.noFeatures}
          </span>
          {result.inputSummary.acousticSummary && (
            <span>
              <strong>{dict.result.audioPrefix}</strong> {result.inputSummary.acousticSummary}
            </span>
          )}
        </div>

        <div className={styles.infoBlock}>
          <div className={styles.infoHeader}>
            <ShieldCheck size={17} className={styles.infoIcon} aria-hidden="true" />
            <span>{dict.result.contextScopeLabel}</span>
          </div>
          <span>
            <strong>{dict.result.contextPrefix}</strong> {result.inputSummary.selectedContextLabel}
          </span>
          <span>
            <strong>{dict.result.rulesCountPrefix}</strong> {result.evaluatedRulesCount}
          </span>
        </div>
      </div>

      {result.crossSpeciesWarning && (
        <div className={styles.warningBox}>
          <strong>{dict.result.crossSpeciesTitle}</strong> {result.crossSpeciesWarning}
        </div>
      )}

      {result.status === 'insufficient_data' || !result.primary ? (
        <div className={styles.warningBox}>
          <strong>{dict.result.insufficientTitle}</strong>
          <span>{result.insufficientDataReason}</span>
          {result.missingDataHints.length > 0 && (
            <ul className={styles.hintList}>
              {result.missingDataHints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          <article className={styles.translationCard}>
            <div className={styles.translationHeader}>
              <Heart size={20} className={styles.infoIcon} aria-hidden="true" />
              <h3 className={styles.translationTitle}>{result.primary.title}</h3>
            </div>

            <p className={styles.quote}>{result.primary.humanTranslation}</p>
            <p className={styles.bodyText}>{result.primary.explanation}</p>

            <div className={styles.whyBox}>
              <Lightbulb size={18} className={styles.infoIcon} aria-hidden="true" />
              <span>
                <strong>{dict.result.speciesWhyLabel}</strong> {result.primary.speciesSpecificNote}
              </span>
            </div>

            <ConfidenceBar
              percent={result.primary.confidence.finalPercent}
              label={dict.result.confidenceLabel}
            />

            <div className={styles.formulaBox}>
              <strong>{dict.result.formulaTitle}</strong>
              <span className={styles.formulaCode}>
                {result.primary.confidence.formulaDescription} ={' '}
                {result.primary.confidence.finalPercent}%
              </span>
              <span>{result.primary.confidence.interpretationMeaning}</span>
            </div>
          </article>

          <div className={styles.sourcesList}>
            <div className={styles.sectionHeader}>
              <Scale size={18} className={styles.infoIcon} aria-hidden="true" />
              <h3 className={styles.subHeading}>{dict.result.alternativesTitle}</h3>
            </div>
            <div className={styles.altGrid}>
              {result.primary.alternatives.map((alt) => (
                <article key={alt.title} className={styles.altCard}>
                  <AlertTriangle size={18} className={styles.altIcon} aria-hidden="true" />
                  <div className={styles.altBody}>
                    <strong>{alt.title}</strong>
                    <span>{alt.explanation}</span>
                    <span>
                      <em>{dict.result.whenLikely}</em> {alt.whenLikely}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className={styles.sourcesList}>
            <h3 className={styles.subHeading}>{dict.result.sourcesTitle}</h3>
            {result.primary.sources.map((source) => (
              <SourceBadge key={source.id} dict={dict} source={source} />
            ))}
          </div>

          <FeedbackControls
            dict={dict}
            ruleId={result.primary.ruleId}
            ruleTitle={result.primary.title}
            speciesId={result.species.id}
            onAdapted={onAdapted}
          />
        </>
      )}
    </section>
  );
}
