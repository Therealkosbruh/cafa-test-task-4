'use client';

import type { InterpretationResult } from '@/entities/animal/model/types';
import type { Dictionary } from '@/shared/lib/i18n';
import { BackIcon } from '@/shared/ui/BackIcon';
import { AdaptationPanel } from '@/widgets/adaptation-drawer/ui/AdaptationPanel';
import { InterpretationPanel } from '@/widgets/interpretation-panel/ui/InterpretationPanel';
import styles from '@/widgets/translator-workspace/ui/TranslatorWorkspace.module.scss';

interface ResultStepProps {
  dict: Dictionary;
  result?: InterpretationResult;
  isLoading: boolean;
  errorMessage?: string;
  onBackToForm: () => void;
  onChangeSpecies: () => void;
  onAdapted: () => void;
}

export function ResultStep({
  dict,
  result,
  isLoading,
  errorMessage,
  onBackToForm,
  onChangeSpecies,
  onAdapted,
}: ResultStepProps) {
  return (
    <section className={styles.stepWrap}>
      <div className={styles.navRow}>
        <button type="button" className={styles.backBtn} onClick={onBackToForm}>
          <BackIcon />
          {dict.steps.backToForm}
        </button>
        <button type="button" className={styles.backBtn} onClick={onChangeSpecies}>
          {dict.steps.changeSpecies}
        </button>
      </div>

      <InterpretationPanel
        dict={dict}
        result={result}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onAdapted={onAdapted}
      />

      <AdaptationPanel dict={dict} onReset={onAdapted} />
    </section>
  );
}
