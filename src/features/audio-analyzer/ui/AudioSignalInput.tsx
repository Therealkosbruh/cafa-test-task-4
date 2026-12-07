'use client';

import { AudioLines, Upload, X } from 'lucide-react';
import { useId, useState, type ChangeEvent } from 'react';
import type { AcousticMetrics } from '@/entities/animal/model/types';
import { analyzeAudioFile } from '@/features/audio-analyzer/lib/analyzeAudioBuffer';
import styles from '@/features/audio-analyzer/ui/AudioSignalInput.module.scss';
import type { Dictionary } from '@/shared/lib/i18n';

interface AudioSignalInputProps {
  dict: Dictionary;
  metrics?: AcousticMetrics;
  onChange: (metrics: AcousticMetrics | undefined) => void;
}

export function AudioSignalInput({ dict, metrics, onChange }: AudioSignalInputProps) {
  const inputId = useId();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeAudioFile(file);
      onChange(result);
    } catch {
      setError(dict.audio.decodeError);
      onChange(undefined);
    } finally {
      setIsAnalyzing(false);
      event.target.value = '';
    }
  }

  return (
    <div className={styles.box}>
      <div className={styles.row}>
        <span className={styles.label}>
          <AudioLines size={16} aria-hidden="true" />
          {dict.audio.label}
        </span>
        <div>
          <label htmlFor={inputId} className={styles.uploadBtn}>
            <Upload size={14} aria-hidden="true" />
            {isAnalyzing ? dict.audio.analyzing : dict.audio.upload}
          </label>
          <input
            id={inputId}
            type="file"
            accept="audio/*"
            className={styles.fileInput}
            onChange={handleFileChange}
            disabled={isAnalyzing}
          />
        </div>
      </div>

      {metrics && (
        <div className={styles.row}>
          <span className={styles.metrics}>
            {metrics.sourceName} · ~{metrics.dominantFrequencyHz} Гц · {metrics.durationMs} мс ·{' '}
            {metrics.isRhythmic ? dict.audio.rhythmic : dict.audio.nonRhythmic}
          </span>
          <button
            type="button"
            className={styles.clearBtn}
            onClick={() => onChange(undefined)}
          >
            <X size={12} aria-hidden="true" /> {dict.audio.remove}
          </button>
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
