import styles from '@/widgets/footer/ui/AppFooter.module.scss';

export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <a
        href="https://github.com/Therealkosbruh"
        target="_blank"
        rel="noopener noreferrer"
        className={styles.footerLink}
      >
        © Therealkos
      </a>
    </footer>
  );
}
