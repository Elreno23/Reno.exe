import styles from './AppShell.module.css';

type AppShellProps = {
  children: React.ReactNode;
  status?: React.ReactNode;
};

export function AppShell({ children, status }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <h1 className={styles.brand}>RENO.EXE</h1>
        {status}
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <span>THE LAST DEVELOPER</span>
      </footer>
    </div>
  );
}
