'use client';

import { BookPlus, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { MAX_ADAPTATION_DELTA } from '@/entities/animal/lib/interpretSignal';
import type { SpeciesId } from '@/entities/animal/model/types';
import { useAdaptationStore } from '@/features/feedback-adaptation/model/useAdaptationStore';
import styles from '@/features/feedback-adaptation/ui/FeedbackControls.module.scss';
import type { Dictionary } from '@/shared/lib/i18n';

interface FeedbackControlsProps {
  dict: Dictionary;
  ruleId: string;
  ruleTitle: string;
  speciesId: SpeciesId;
  onAdapted: () => void;
}

export function FeedbackControls({
  dict,
  ruleId,
  ruleTitle,
  speciesId,
  onAdapted,
}: FeedbackControlsProps) {
  const [rationale, setRationale] = useState('');
  const [doi, setDoi] = useState('');
  const currentEntry = useAdaptationStore((state) => state.deltas[ruleId]);
  const applyFeedback = useAdaptationStore((state) => state.applyFeedback);
  const addVerifiedNote = useAdaptationStore((state) => state.addVerifiedNote);

  const currentDelta = currentEntry?.delta ?? 0;
  const maxPercent = Math.round(MAX_ADAPTATION_DELTA * 100);

  function handleFeedback(action: 'confirm' | 'dispute'): void {
    applyFeedback({
      ruleId,
      ruleTitle,
      speciesId,
      action,
      rationale,
    });
    setRationale('');
    onAdapted();
  }

  function handleAddNote(): void {
    if (!rationale.trim()) {
      return;
    }
    addVerifiedNote({
      ruleId,
      ruleTitle,
      speciesId,
      note: rationale,
      doi,
    });
    setRationale('');
    setDoi('');
    onAdapted();
  }

  return (
    <div className={styles.box}>
      <h3 className={styles.heading}>{dict.feedback.title}</h3>
      <p className={styles.disclaimer}>
        {dict.feedback.disclaimerPrefix}
        {maxPercent}
        {dict.feedback.disclaimerSuffix}
      </p>

      <input
        type="text"
        className={styles.input}
        placeholder={dict.feedback.rationalePlaceholder}
        value={rationale}
        onChange={(e) => setRationale(e.target.value)}
        aria-label={dict.feedback.rationalePlaceholder}
      />

      <input
        type="text"
        className={styles.input}
        placeholder={dict.feedback.doiPlaceholder}
        value={doi}
        onChange={(e) => setDoi(e.target.value)}
        aria-label={dict.feedback.doiPlaceholder}
      />

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btnConfirm}
          onClick={() => handleFeedback('confirm')}
        >
          <ThumbsUp size={14} aria-hidden="true" /> {dict.feedback.confirmBtn}
        </button>
        <button
          type="button"
          className={styles.btnDispute}
          onClick={() => handleFeedback('dispute')}
        >
          <ThumbsDown size={14} aria-hidden="true" /> {dict.feedback.disputeBtn}
        </button>
        <button
          type="button"
          className={styles.btnNote}
          onClick={handleAddNote}
          disabled={!rationale.trim()}
        >
          <BookPlus size={14} aria-hidden="true" /> {dict.feedback.addNoteBtn}
        </button>
      </div>

      <span className={styles.currentDelta}>
        {dict.feedback.currentDelta} {currentDelta >= 0 ? '+' : ''}
        {Math.round(currentDelta * 100)}% ({dict.feedback.limit}
        {maxPercent}%, {dict.feedback.edits} {currentEntry?.feedbackCount ?? 0})
      </span>
    </div>
  );
}
