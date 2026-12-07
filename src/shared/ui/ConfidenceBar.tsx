import styles from '@/shared/ui/ConfidenceBar.module.scss';

interface ConfidenceBarProps {
  percent: number;
  label?: string;
}

function getLevel(percent: number): 'high' | 'medium' | 'low' {
  if (percent >= 70) {
    return 'high';
  }
  if (percent >= 48) {
    return 'medium';
  }
  return 'low';
}

export function ConfidenceBar({ percent, label = 'Уверенность гипотезы' }: ConfidenceBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{clamped}%</span>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className={styles.fill} data-level={getLevel(clamped)} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
