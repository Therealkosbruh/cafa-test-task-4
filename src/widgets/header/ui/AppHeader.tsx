'use client';

import type { Locale } from '@/shared/lib/i18n';
import styles from '@/widgets/header/ui/AppHeader.module.scss';

interface AppHeaderProps {
  brand: string;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onLogoClick: () => void;
}

export function AppHeader({
  brand,
  locale,
  onLocaleChange,
  onLogoClick,
}: AppHeaderProps) {
  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.logo}
        onClick={onLogoClick}
        aria-label={brand}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          fill="none"
          stroke="#c4c9d6"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="13" />
          <path d="M9 17c2-4 5-6 7-6s5 2 7 6" />
          <path d="M12 20c1.3-2 2.6-3 4-3s2.7 1 4 3" />
          <circle cx="16" cy="22" r="1.2" fill="#c4c9d6" stroke="none" />
        </svg>
        <span className={styles.logoText}>{brand}</span>
      </button>

      <div className={styles.langToggle} role="group" aria-label="Language">
        <button
          type="button"
          className={styles.langBtn}
          data-active={locale === 'ru'}
          onClick={() => onLocaleChange('ru')}
        >
          RU
        </button>
        <button
          type="button"
          className={styles.langBtn}
          data-active={locale === 'en'}
          onClick={() => onLocaleChange('en')}
        >
          EN
        </button>
      </div>
    </header>
  );
}
