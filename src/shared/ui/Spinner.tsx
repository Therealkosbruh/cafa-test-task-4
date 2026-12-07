import styles from '@/shared/ui/Spinner.module.scss';

interface SpinnerProps {
  title: string;
  subtitle?: string;
}

export function Spinner({ title, subtitle }: SpinnerProps) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p className={styles.title}>{title}</p>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}
