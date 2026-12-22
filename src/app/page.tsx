import { CharacterPanel } from '@/components/character/CharacterPanel';
import { HQEnvironment } from '@/components/hq/HQEnvironment';
import { StatusIndicators } from '@/components/hq/StatusIndicators';
import { AppShell } from '@/components/layout/AppShell';
import { StoryTerminal } from '@/components/narrative/StoryTerminal';
import { EmptyState } from '@/components/ui/EmptyState';
import { NARRATIVE_ENTRY_NODE_ID, NARRATIVE_GRAPH } from '@/data/narrative';
import { NarrativeProvider } from '@/state/NarrativeContext';
import type { Language, LocalizedText } from '@/types/content';
import type { CharacterViewModel, HqStatusViewModel } from '@/types/ui';

const LANGUAGE: Language = 'es';

const ENVIRONMENT_PLACEHOLDER: LocalizedText = {
  es: 'Entorno del cuartel general.',
  en: 'Headquarters environment.',
};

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
      <NarrativeProvider graph={NARRATIVE_GRAPH} entryNodeId={NARRATIVE_ENTRY_NODE_ID}>
        <HQEnvironment
          language={LANGUAGE}
          terminal={<StoryTerminal language={LANGUAGE} />}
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
      </NarrativeProvider>
    </AppShell>
  );
}
