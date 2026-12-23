import type { NarrativeNode } from '@/types/narrative';

export const ch1: NarrativeNode[] = [
  {
    kind: 'dialogue',
    id: 'ch1.1',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'Ahí estás. Encaramado a un convoy reventado, como un trofeo de SKYNET.',
        en: 'There you are. Perched on a wrecked convoy like a SKYNET trophy.',
      },
    ],
    next: 'ch1.2',
  },
  {
    kind: 'puzzle',
    id: 'ch1.2',
    chapter: 'ch1',
    puzzleId: 'circuit-1',
    prompt: {
      es: 'La señal que captaste era mía. Este relay llevaba años muerto.',
      en: "That signal you caught was mine. This relay's been dead for years.",
    },
    instructions: {
      es: 'Conecta los circuitos desde la entrada hasta la salida.',
      en: 'Connect the circuits from the input to the output.',
    },
    hint: {
      es: 'Evita las celdas cortadas: el camino válido baja por la columna derecha.',
      en: 'Avoid cut cells: the valid path goes down the right column.',
    },
    onSuccess: { next: 'ch1.3' },
    onMistake: { sets: { alert_raised: true } },
    onSkip: { sets: { time_lost: true }, next: 'ch1.3' },
  },
  {
    kind: 'dialogue',
    id: 'ch1.3',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'Vaya. Respondes rápido. Eso me gusta. Y me da igual de mala espina.',
        en: 'Huh. You answer fast. I like that. And it gives me the creeps anyway.',
      },
    ],
    next: 'ch1.4',
  },
  {
    kind: 'choice',
    id: 'ch1.4',
    chapter: 'ch1',
    prompt: { es: '¿Quién eres?', en: 'Who are you?' },
    options: [
      {
        label: {
          es: 'Soy desarrollador. Buscaba esta señal.',
          en: "I'm a developer. I was looking for this signal.",
        },
        next: 'ch1.5',
        sets: { identity_honest: true },
      },
      {
        label: {
          es: '¿Importa? Solo quería ver si alguien respondía.',
          en: 'Does it matter? I just wanted to see if anyone would answer.',
        },
        next: 'ch1.6',
      },
      {
        label: { es: '[SILENCIO]', en: '[SILENCE]' },
        next: 'ch1.7',
        sets: { trust_level: 0 },
      },
    ],
  },
  {
    kind: 'dialogue',
    id: 'ch1.5',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'Un desarrollador. Claro. Por eso sigues vivo en una terminal sin luz.',
        en: "A developer. Sure. That's why you're still alive in a terminal with no power.",
      },
    ],
    next: 'ch1.8',
  },
  {
    kind: 'dialogue',
    id: 'ch1.6',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'Alguien que responde. Ya es más de lo que consigue SKYNET últimamente.',
        en: "Someone who answers. That's already more than SKYNET gets lately.",
      },
    ],
    next: 'ch1.8',
  },
  {
    kind: 'dialogue',
    id: 'ch1.7',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'El silencio también es una respuesta. No me convence. Pero te lo apunto.',
        en: "Silence is an answer too. I'm not convinced. But I'll write it down.",
      },
    ],
    next: 'ch1.8',
  },
  {
    kind: 'dialogue',
    id: 'ch1.8',
    chapter: 'ch1',
    speaker: 'reno',
    lines: [
      {
        es: 'Si quieres hacer algo más que mirar una pantalla muerta, tengo trabajo. Otro capítulo.',
        en: "If you want to do more than stare at a dead screen, I've got work. Another chapter.",
      },
    ],
    next: 'end-preview',
  },
  {
    kind: 'ending',
    id: 'end-preview',
    title: { es: 'FIN DEL FRAGMENTO — CAPÍTULO 1', en: 'END OF FRAGMENT — CHAPTER 1' },
    epilogue: [
      {
        es: 'Fragmento provisional de LA SEÑAL. La historia continúa en los próximos capítulos.',
        en: 'Provisional fragment of THE SIGNAL. The story continues in the next chapters.',
      },
    ],
  },
];
