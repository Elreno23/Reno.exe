import styles from './AppShell.module.css';

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>RENO.EXE</span>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <span>THE LAST DEVELOPER</span>
      </footer>
    </div>
  );
}
