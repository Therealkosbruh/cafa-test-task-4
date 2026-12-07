'use client';

import { RotateCcw } from 'lucide-react';
import { useAdaptationStore } from '@/features/feedback-adaptation/model/useAdaptationStore';
import type { Dictionary } from '@/shared/lib/i18n';
import styles from '@/widgets/adaptation-drawer/ui/AdaptationPanel.module.scss';

interface AdaptationPanelProps {
  dict: Dictionary;
  onReset: () => void;
}

export function AdaptationPanel({ dict, onReset }: AdaptationPanelProps) {
  const deltas = useAdaptationStore((state) => state.deltas);
  const logs = useAdaptationStore((state) => state.logs);
  const resetAll = useAdaptationStore((state) => state.resetAll);

  const activeDeltasCount = Object.keys(deltas).length;

  function handleReset(): void {
    resetAll();
    onReset();
  }

  return (
    <section className={styles.panel} aria-label={dict.adaptation.title}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {dict.adaptation.title} ({activeDeltasCount} {dict.adaptation.changesUnit})
        </h2>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={handleReset}
          disabled={activeDeltasCount === 0 && logs.length === 0}
        >
          <RotateCcw size={14} aria-hidden="true" /> {dict.adaptation.resetBtn}
        </button>
      </div>

      {logs.length === 0 ? (
        <p className={styles.empty}>{dict.adaptation.empty}</p>
      ) : (
        <ul className={styles.list}>
          {logs.slice(0, 8).map((item) => (
            <li key={item.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span>{item.ruleTitle}</span>
                <span className={styles.delta}>
                  {Math.round(item.previousDelta * 100)}% → {Math.round(item.newDelta * 100)}%
                </span>
              </div>
              <div>{item.rationale}</div>
              <div className={styles.meta}>
                {dict.adaptation.species} {item.speciesId} · {dict.adaptation.type} {item.action}
                {item.referenceDoi ? ` · DOI: ${item.referenceDoi}` : ''} ·{' '}
                {new Date(item.timestamp).toLocaleTimeString('ru-RU')}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
