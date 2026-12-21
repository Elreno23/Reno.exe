import { CharacterPanel } from '@/components/character/CharacterPanel';
import { HQEnvironment } from '@/components/hq/HQEnvironment';
import { StatusIndicators } from '@/components/hq/StatusIndicators';
import { AppShell } from '@/components/layout/AppShell';
import { Terminal } from '@/components/terminal/Terminal';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Language, LocalizedText } from '@/types/content';
import type {
  ActionViewModel,
  CharacterViewModel,
  HqStatusViewModel,
  TerminalLineViewModel,
} from '@/types/ui';

const LANGUAGE: Language = 'es';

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

const ENVIRONMENT_PLACEHOLDER: LocalizedText = {
  es: 'Entorno del cuartel general.',
  en: 'Headquarters environment.',
};

const PROVISIONAL_ACTIONS: ActionViewModel[] = [
  {
    id: 'sample-profile',
    label: { es: 'Ver perfil', en: 'View profile' },
    variant: 'primary',
  },
  {
    id: 'sample-projects',
    label: { es: 'Proyectos', en: 'Projects' },
    variant: 'secondary',
  },
  {
    id: 'sample-continue',
    label: { es: 'Continuar ▸', en: 'Continue ▸' },
    variant: 'secondary',
    disabled: true,
  },
];

const PROVISIONAL_STATUS: HqStatusViewModel = {
  connection: {
    id: 'connection',
    label: { es: 'Conexión', en: 'Connection' },
    value: { es: 'Estable', en: 'Stable' },
    tone: 'nominal',
    shape: 'dot',
  },
  surveillance: {
    id: 'surveillance',
    label: { es: 'Vigilancia', en: 'Surveillance' },
    value: { es: 'Activa', en: 'Active' },
    tone: 'warning',
    shape: 'triangle',
  },
  threat: {
    id: 'threat',
    label: { es: 'Amenaza', en: 'Threat' },
    value: { es: 'Baja', en: 'Low' },
    tone: 'neutral',
    shape: 'diamond',
  },
};

const RENO: CharacterViewModel = {
  name: { es: 'Reno', en: 'Reno' },
  role: {
    es: 'Último desarrollador de la Resistencia',
    en: 'Last developer of the Resistance',
  },
};

const RENO_PORTRAIT_ALT: LocalizedText = {
  es: 'Retrato provisional de Reno',
  en: 'Provisional portrait of Reno',
};

export default function HomePage() {
  return (
    <AppShell
      status={
        <StatusIndicators status={PROVISIONAL_STATUS} language={LANGUAGE} />
      }
    >
      <HQEnvironment
        language={LANGUAGE}
        terminal={
          <Terminal
            lines={SAMPLE_LINES}
            actions={PROVISIONAL_ACTIONS}
            language={LANGUAGE}
          />
        }
        character={
          <CharacterPanel
            character={RENO}
            portraitAlt={RENO_PORTRAIT_ALT}
            language={LANGUAGE}
          />
        }
        environment={
          <EmptyState message={ENVIRONMENT_PLACEHOLDER} language={LANGUAGE} />
        }
      />
    </AppShell>
  );
}
