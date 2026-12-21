import { HQEnvironment } from '@/components/hq/HQEnvironment';
import { AppShell } from '@/components/layout/AppShell';
import { Terminal } from '@/components/terminal/Terminal';
import type { TerminalLineViewModel } from '@/types/ui';

const SAMPLE_LINES: TerminalLineViewModel[] = [
  {
    id: 'sample-1',
    speaker: 'system',
    text: {
      es: 'Conexión establecida. Interfaz en construcción.',
      en: 'Connection established. Interface under construction.',
    },
  },
];

export default function HomePage() {
  return (
    <AppShell>
      <HQEnvironment
        terminal={<Terminal lines={SAMPLE_LINES} />}
        character={<p>Panel de personaje.</p>}
        environment={<p>Entorno del cuartel general.</p>}
      />
    </AppShell>
  );
}
