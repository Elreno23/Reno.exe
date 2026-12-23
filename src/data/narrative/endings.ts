import type { EndingNode } from '@/types/narrative';

export const NARRATIVE_ENDINGS: EndingNode[] = [
  {
    kind: 'ending',
    id: 'end-ally',
    conditions: [
      { flag: 'mutual_survival', equals: true },
      { flag: 'trust_level', equals: 2 },
    ],
    title: { es: 'SOCIOS DE TRINCHERA', en: 'TRENCH PARTNERS' },
    epilogue: [
      {
        es: 'La resistencia vuelve a tener dos desarrolladores. Reno no lo dice en voz alta, pero te ha guardado una terminal junto a la suya.',
        en: "The resistance has two developers again. Reno won't say it out loud, but he's saved you a terminal next to his.",
      },
    ],
  },
  {
    kind: 'ending',
    id: 'end-martyr',
    conditions: [{ flag: 'reno_sacrificed', equals: true }],
    title: { es: 'TESTAMENTO', en: 'TESTAMENT' },
    epilogue: [
      {
        es: 'Reno se queda manteniendo la línea para que tú cruces. Lo último que te deja es el acceso a su trabajo.',
        en: 'Reno holds the line so you can cross. The last thing he leaves you is access to his work.',
      },
    ],
  },
  {
    kind: 'ending',
    id: 'end-extracted',
    conditions: [
      { flag: 'data_recovered', equals: true },
      { flag: 'reno_down', equals: true },
    ],
    title: { es: 'LOS DATOS SOBREVIVEN', en: 'THE DATA SURVIVES' },
    epilogue: [
      {
        es: 'El disco sale del sector. Reno no. En algún lugar, su último commit sigue compilando sin él.',
        en: "The drive makes it out of the sector. Reno doesn't. Somewhere, his last commit keeps compiling without him.",
      },
    ],
  },
  {
    kind: 'ending',
    id: 'end-ghost',
    conditions: [
      { flag: 'extraction_failed', equals: true },
      { flag: 'skynet_aware', equals: true },
    ],
    title: { es: 'FANTASMA', en: 'GHOST' },
    epilogue: [
      {
        es: 'SKYNET se queda con el nodo. Tu rastro se corta antes de que pueda seguirte. Sobrevives sin que nadie lo sepa.',
        en: 'SKYNET takes the node. Your trail cuts off before it can follow you. You survive without anyone knowing.',
      },
    ],
  },
];
