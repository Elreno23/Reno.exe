# SPEC.md — RENO.EXE

## 1. Overview

RENO.EXE — THE LAST DEVELOPER es un portafolio interactivo narrativo ambientado en un mundo post-apocalíptico donde una resistencia humana combate contra SKYNET. El visitante interactúa mediante una terminal retro-futurista, dialoga con el personaje Reno, sufre intervenciones de SKYNET, toma decisiones con consecuencias persistentes y alcanza uno de varios finales.

La experiencia funciona simultáneamente como portafolio profesional: la información de perfil, CV, proyectos y contacto es accesible en todo momento, con o sin narrativa completada.

**Status:** APPROVED (2026-12-21) — Gate 0.8 cerrado; sincronizado con `DECISIONS.md`. Los detalles de contenido narrativo (diálogos, escenas, decisiones y condiciones de finales) siguen revisables dentro de D-009.

## 2. Goals

1. Experiencia narrativa ramificada, coherente y memorable.
2. Portafolio profesional completo, accesible y legible.
3. Identidad visual retro-futurista consistente (ver `DESIGN_SYSTEM.md`).
4. Mantenibilidad: contenido como datos, motor separado de la presentación.
5. Responsive (desktop + móvil) y accesible (teclado, contraste, `prefers-reduced-motion`).

## 3. Non-goals (fuera del MVP)

- Entorno 3D interactivo.
- Generación de historia mediante LLM en tiempo real.
- Backend, base de datos o servicios externos.
- Animación compleja de personajes o generación de voz.
- Multiusuario, cuentas o sincronización en la nube.
- Un framework de i18n completo (next-intl, react-i18next): el bilingüismo (D-006) se resuelve con `LocalizedText` nativo, sin dependencias.

## 4. Functional requirements

### 4.1 Resistance HQ

- FR-1. La pantalla principal presenta el entorno del Cuartel General de la Resistencia con marco de terminal.
- FR-2. El entorno muestra indicadores de estado (conexión, vigilancia, amenaza) derivados del estado narrativo, nunca hardcodeados.

### 4.2 Terminal (D-017: sin comandos libres)

- FR-3. La terminal mantiene su identidad visual CRT y su rol narrativo, pero no es un intérprete de comandos libres.
- FR-4. La navegación del portafolio se realiza mediante opciones seleccionables y acciones contextuales con estética de terminal, operables con teclado y ratón.
- FR-5. Ninguna interacción exige escribir comandos, programar o conocimientos técnicos previos.
- FR-6. El output se renderiza con efecto typewriter que respeta `prefers-reduced-motion`.
- FR-7. La salida de la terminal es legible por lectores de pantalla (`aria-live="polite"`).

### 4.3 Narrativa

- FR-8. La historia avanza mediante nodos de diálogo, escena y elección según el grafo en `src/data/narrative/`.
- FR-9. Las elecciones pueden establecer flags de consecuencia; las transiciones pueden estar condicionadas por flags.
- FR-10. Las consecuencias persisten entre capítulos y entre sesiones (`localStorage`, con campo `version` para migraciones).
- FR-11. Existen múltiples finales; el final alcanzado queda registrado en el estado.
- FR-12. La intervención de SKYNET modifica la identidad visual (paleta, overlay) y bloquea temporalmente el input.
- FR-13. Todo camino del grafo narrativo termina en un nodo `ending`; no existen nodos huérfanos (verificado por test).

### 4.4 Portafolio profesional

- FR-14. Perfil profesional, CV (experiencia, formación, skills), proyectos y contacto accesibles por ruta directa y mediante las opciones de la terminal (FR-4).
- FR-15. El acceso a la información profesional no requiere completar la narrativa.
- FR-16. Los proyectos usan una plantilla reutilizable alimentada por datos estructurados.

### 4.5 Navegación y UX

- FR-17. Navegación completa por teclado (terminal, elecciones, secciones).
- FR-18. Progreso narrativo recuperable al recargar (acción contextual "continue" de la terminal).
- FR-19. Estados de carga, vacío y error definidos donde aplique.

### 4.6 Idioma (D-006, aprobada con modificación)

- FR-20. La experiencia es bilingüe: español e inglés, seleccionable por el visitante.
- FR-21. El idioma elegido se persiste en `localStorage` y se aplica a narrativa, portafolio e interfaz de terminal.
- FR-22. Todo texto de contenido narrativo y portafolio se define como `LocalizedText { es, en }` en los archivos de datos; el motor no distingue idiomas.

### 4.7 Cinemáticas (D-014, concepto aprobado)

- FR-23. Los nodos `cinematic` reproducen assets pre-renderizados (vídeo o imagen) dentro del marco terminal, con `poster` y carga diferida (`preload="none"`).
- FR-24. Reproducción silenciada por defecto; saltable con teclado tras un mínimo de exposición (~1.5s); el motor no avanza automáticamente.
- FR-25. Degradación elegante: si el asset falta o falla la carga, se muestran `fallbackLines` en la terminal; el juego es 100% jugable sin ningún vídeo.
- FR-26. Con `prefers-reduced-motion` se muestra `poster` + `fallbackLines`, sin reproducción.
- FR-27. La producción de assets permanece condicionada a D-015 (PROPOSED): el sistema no debe depender de su existencia.

### 4.8 Interacciones de puzzle (D-016)

- FR-28. Tres mecánicas con justificación narrativa: conectar circuitos (CH1), redirigir una red (CH2), reconstruir patrones (CH4). CH3 y CH5 no llevan puzzle.
- FR-29. Las tres mecánicas comparten arquitectura: `PuzzleDefinition` con funciones puras (`applyMove`, `isSolved`, `isFail`) y un `PuzzleHost` compartido; solo la vista es específica.
- FR-30. El error (`onMistake`) produce consecuencias narrativas inmediatas (alerta, daño, tiempo perdido) y nunca bloquea la historia.
- FR-31. Distinción explícita entre equivocarse (reintento con consecuencia) y abandonar (`onSkip`: continuar con consecuencias narrativas). Sin límite de intentos.
- FR-32. Pistas contextuales disponibles a demanda; tras 3 errores se sugiere automáticamente la pista, con el control siempre en el visitante.
- FR-33. Sin temporizadores obligatorios: 30–60s por puzzle es objetivo de diseño, no límite funcional.
- FR-34. Accesibilidad: indicaciones nunca basadas exclusivamente en color; paridad ratón/teclado/pantalla táctil.
- FR-35. Los puzzles alteran la situación inmediata pero no determinan los finales: los flags de puzzle no aparecen en ninguna condición de `ending` (verificado por test de grafo).

## 5. Technical specification

- Stack: Next.js (App Router), TypeScript, React 18+, CSS Modules + tokens CSS, Framer Motion (solo transiciones justificadas).
- Estado narrativo: `useReducer` + Context; reducer puro testeable sin UI.
- Persistencia: `localStorage` con `version`; hidratación tras mount para evitar mismatch SSR.
- Datos narrativos: grafo dirigido de nodos tipados en `src/data/narrative/`.
- Motor: `src/engine/` — `reducer.ts`, `actions.ts`, `selectors.ts`, `persistence.ts`, `graph.ts`. Sin dependencia de React.
- Testing: Vitest + Testing Library (+ Playwright E2E opcional mínimo) (D-005, APPROVED). Ver `DECISIONS.md` D-005.
- Deploy objetivo: sitio estático (`output: 'export'` opcional), sin features de servidor.

### 5.1 Modelo narrativo (refinado, incorpora correcciones del informe de Fase 0 y D-006)

```ts
type ChapterId = string;   // 'ch1' | 'ch2' | ...
type NodeId = string;      // 'ch2.3' etc.
type EndingId = string;    // 'end-ally', ...
type Language = 'es' | 'en';
type LocalizedText = { es: string; en: string };  // D-006: todo contenido bilingüe
type FlagSets = Record<string, boolean | number | string>;

type Condition = { flag: string; equals?: boolean | number | string };

type MediaAsset = {   // D-014
  kind: 'video' | 'image';
  src: string;              // '/cinematics/v2-pursuit.webm'
  poster: string;           // fallback visual + lazy-load
  alt: LocalizedText;       // descripción accesible
};

type NarrativeOption = {
  label: LocalizedText;
  next: NodeId | EndingId;
  sets?: FlagSets;
  conditions?: Condition[];   // opción visible/solo si se cumple
};

type NarrativeNode =
  | { kind: 'dialogue'; id: NodeId; chapter: ChapterId;
      speaker: 'reno' | 'skynet' | 'system';
      lines: LocalizedText[];
      onEnter?: FlagSets;
      next: NodeId | EndingId }
  | { kind: 'scene'; id: NodeId; chapter: ChapterId;
      effect: 'skynet' | 'alert' | 'calm';
      lines: LocalizedText[];
      onEnter?: FlagSets;
      next: NodeId | EndingId }
  | { kind: 'choice'; id: NodeId; chapter: ChapterId;
      prompt: LocalizedText;
      options: NarrativeOption[] }
  | { kind: 'cinematic'; id: NodeId; chapter: ChapterId;   // D-014
      media: MediaAsset;
      caption?: LocalizedText;
      fallbackLines: LocalizedText[];   // sustituye al vídeo (obligatorias)
      onEnter?: FlagSets;
      next: NodeId | EndingId }
  | { kind: 'puzzle'; id: NodeId; chapter: ChapterId;      // D-016
      puzzleId: string;               // referencia a src/data/puzzles/
      prompt: LocalizedText;          // encuadre narrativo
      instructions: LocalizedText;
      hint: LocalizedText;
      onSuccess: { sets?: FlagSets; next: NodeId | EndingId };
      onMistake: { sets?: FlagSets }; // reintento + consecuencia inmediata
      onSkip: { sets?: FlagSets; next: NodeId | EndingId } }
  | { kind: 'ending'; id: EndingId;
      conditions?: Condition[];       // D-021: todas deben cumplirse; prioridad = orden en endings.ts
      title: LocalizedText;
      epilogue: LocalizedText[];
      achievement?: string };

type PuzzleKind = 'circuit' | 'pattern' | 'route';

// Contrato compartido por las tres mecánicas (D-016): puro, testeable sin UI
type PuzzleDefinition<TState, TMove> = {
  kind: PuzzleKind;
  initial: TState;
  applyMove(state: TState, move: TMove): TState;   // puro
  isSolved(state: TState): boolean;                // puro
  isFail(state: TState): boolean;                  // puro: consecuencia, no bloqueo
};
```

Nota D-006: el motor, el estado y la persistencia son agnósticos del idioma; el idioma activo es estado de UI (persistido aparte) y solo afecta a la presentación. Los flags (`identity_honest`, `trust_level`, …) nunca contienen texto localizado.

Nota D-016: el estado transitorio de cada puzzle (posiciones, cables, selección) vive en el sistema local del puzzle, nunca en `NarrativeState`; solo los `sets` de éxito/error/abandono llegan al estado narrativo. Los validadores son puros y testeables sin renderizar UI (D-002/D-005).

Nota D-021: los finales se resuelven una sola vez al salir del último nodo de `ch5`, que apunta al destino reservado `ending:resolve`. El motor evalúa los nodos `ending` con `conditions` en el orden del grafo (orden de `src/data/narrative/endings.ts`, prioridad `ALLY > MARTYR > EXTRACTED > GHOST`) y entra en el primer final que coincide; si ninguno coincide, el reducer falla (fail-fast). Los flags de puzzle no intervienen.

Correcciones respecto a la propuesta inicial:

1. `requires` por `conditions` (lista explícita, más legible y componible).
2. Añadido `onEnter` para efectos colaterales al entrar en un nodo (reduce flags dispersos en opciones).
3. Las intervenciones de SKYNET son nodos `scene` con `effect: 'skynet'`, unificando el manejo visual.
4. Los nodos `ending` admiten `achievement` para el registro de finales desbloqueados.

### 5.2 Estado

```ts
type NarrativeState = {
  version: number;
  currentNodeId: NodeId;
  chapter: ChapterId;
  flags: Record<string, boolean | number | string>;
  visitedNodeIds: NodeId[];
  history: { nodeId: NodeId; chosenLabel?: string; at: number }[];
  reachedEndingId?: EndingId;
  unlockedEndings: EndingId[];
  completed: boolean;
};
```

## 6. Content contract

- `src/data/narrative/chapters/*.ts`: un archivo por capítulo, exporta `NarrativeNode[]` (incluye nodos `cinematic` y `puzzle`).
- `src/data/narrative/endings.ts`: todos los finales.
- `src/data/puzzles/circuit.ts | route.ts | pattern.ts`: instancias de cada puzzle (config + dificultad progresiva documentada).
- `public/cinematics/`: assets pre-renderizados con `poster` (producción pendiente de D-015; el sistema funciona sin ellos).
- `src/data/portfolio/profile.ts | projects.ts | skills.ts | contact.ts`: contenido profesional real (pendiente del propietario).
- `src/data/terminal.ts`: registro de opciones y acciones contextuales de la terminal (sustituye al antiguo `commands.ts`, D-017).

## 7. Acceptance criteria (MVP)

1. Build de producción sin errores; lint limpio.
2. Suite de tests verde: motor, grafo (sin huérfanos, todos los caminos → ending), persistencia, datos, validadores de puzzle.
3. Recorrido completo jugable en desktop y móvil, con teclado.
4. Información profesional accesible sin narrativa (FR-15).
5. Al menos 3 finales alcanzables y verificables por test.
6. Contraste AA en toda la interfaz.
7. Contenido completo en español e inglés (FR-20–FR-22), sin textos sin traducir.
8. Los 3 puzzles verificables por test en sus tres salidas (éxito / error / abandono); ningún puzzle bloquea la historia (FR-30, FR-35).
9. La experiencia es 100% jugable sin assets de vídeo (fallbacks verificados, FR-25).
10. Ninguna interacción requiere comandos libres ni conocimientos técnicos (D-017).
