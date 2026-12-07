import type { ReactNode } from 'react';
import styles from '@/shared/ui/PageLayout.module.scss';

interface PageLayoutProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function PageLayout({ header, footer, children }: PageLayoutProps) {
  return (
    <div className={styles.page}>
      {header}
      <main className={styles.main}>{children}</main>
      {footer}
    </div>
  );
}
