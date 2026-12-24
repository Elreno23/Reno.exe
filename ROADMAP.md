# ROADMAP.md — RENO.EXE

## Project Status

**Project:** RENO.EXE — THE LAST DEVELOPER

**Current status:** PHASE 2 COMPLETE (A0–A10 implementados y verificados 2026-12-22; QA visual en navegador y contraste AA con CRT → Fase 7); PHASE 3 IN PROGRESS (3.0 configurada; motor 3.1/3.4/3.5/3.6, puente React 3.2/3.3, finales 3.7, validación 3.8, contrato/validadores de puzzles 3.9, integración de puzzles 3.10 e integración de cinemáticas 3.11 implementados y verificados; pendiente 3.12)

**Target:** Functional and visually polished MVP.

**Development mode:** Supervised autonomous development.

**Priority:** Complete the MVP without unnecessary scope expansion.

---

# PHASE 0 — PROJECT DEFINITION

**Status:** COMPLETE — GATE 0.8 CLOSED (2026-12-21)

The objective is to establish the technical, visual and functional foundations before implementation.

### Tasks

- [x] 0.1 Analyze project requirements. *(Informe de análisis de Fase 0, conversación 2026-12-21)*
- [x] 0.2 Propose the technical architecture. *(Informe §3; decisiones D-001…D-005, D-008)*
- [x] 0.3 Define the application structure. *(Informe §4; D-008)*
- [x] 0.4 Define the narrative data model. *(SPEC.md §5.1; D-007 — modelo refinado)*
- [x] 0.5 Define the visual design system. *(DESIGN_SYSTEM.md; D-013)*
- [x] 0.6 Define the initial narrative structure. *(NARRATIVE.md; D-009, D-010)*
- [x] 0.7 Identify technical risks and dependencies. *(Informe §10)*
- [x] 0.8 Present the complete proposal for human approval. *(Gate 0.8 cerrado 2026-12-21; ver DECISIONS.md)*

**Approval gate:** CLOSED (2026-12-21). Implementation authorized from Phase 1 onward.

**Approval status:** Aprobados y vinculantes: D-001…D-010 (incl. D-010b SKYNET), D-009 (estructura), D-013 (con enmiendas), D-014 (concepto), D-016, D-017, D-018. D-015 permanece PROPOSED (validación del primer vídeo de Reno). Bloqueados: D-011 (contenido profesional real), D-012 (artwork definitivo). Ver DECISIONS.md.

---

# PHASE 1 — PROJECT FOUNDATION

**Status:** COMPLETE — VERIFIED (2026-12-21)

### Tasks

- [x] 1.1 Initialize the Next.js application. *(Next.js 16.5.3 App Router, `output: 'export'`, npm)*
- [x] 1.2 Configure TypeScript. *(strict, alias `@/*`, sin `any` implícito)*
- [x] 1.3 Configure styling and global fonts. *(`src/styles/tokens.css` + `globals.css`; IBM Plex Mono y Space Grotesk vía `next/font`)*
- [x] 1.4 Establish the approved folder structure. *(D-008: `src/app`, `components/{layout,terminal,character,ui}`, `engine`, `data/{narrative/chapters,puzzles,portfolio}`, `hooks`, `styles`, `types`, `public/cinematics`)*
- [x] 1.5 Configure linting and basic validation. *(ESLint 9 flat config con `eslint-config-next`; scripts `lint`, `typecheck`, `build`)*
- [x] 1.6 Establish reusable application layouts. *(`RootLayout` + `AppShell` con soporte responsive ≤880px)*
- [x] 1.7 Verify the initial production build. *(`lint`, `typecheck` y `build` sin errores; export estático en `out/`)*

**Expected result:** A functional application foundation with no unnecessary dependencies. *(Solo `next`, `react`, `react-dom` en runtime; Framer Motion y Vitest no se instalan hasta que su fase los requiera.)*

---

# PHASE 2 — VISUAL INTERFACE

**Status:** COMPLETE — IMPLEMENTED (2026-12-22; QA visual en navegador y contraste AA con CRT activos diferidos a Fase 7)

**Progress (2026-12-21):**
- Bloque A implementado y verificado (`lint`, `typecheck`, `build`): contrato UI (`src/types/ui.ts`), HQ shell responsive con 3 zonas, terminal + `OutputLog` con typewriter accesible, panel de personaje e indicador provisional de artwork, hooks de reduced-motion/typewriter, `CrtOverlay`.
- Auditoría visual read-only aplicada: jerarquía de superficies (terminal protagonista), salida apilada en móvil, outline h1/h2/h3, `tabIndex` en el log, etiquetas/aria-label bilingües en componentes existentes, `--color-surface` a +2%, CRT sin flicker continuo, `EmptyState` (`SYSTEM >`), Space Grotesk en marca y nombre.
- A5 implementado y verificado: `StatusIndicators` en cabecera (forma + etiqueta + valor, tonos, fila comprimida en móvil) alimentado por `HqStatusViewModel`; `PROVISIONAL_STATUS` en `page.tsx` hasta el cableado con el motor (Fase 3, FR-2).
- A6 (2.6) implementado y verificado: `ActionList` (acciones primarias `>` y secundarias `[ ]`, hover/focus invertido, disabled con candado y `aria-disabled`, loading con `aria-busy`, `role="group"`, táctiles ≥44px en móvil) integrado en `Terminal`; `PROVISIONAL_ACTIONS` en `page.tsx`. Pendiente cablear `onSelect` con navegación/estado en 6.1 y Fase 3.
- A7 (2.7) implementado y verificado: móvil según `DESIGN_SYSTEM §7` — panel de personaje compacto encima de la terminal (grid areas), cabecera de panel oculta en móvil con `aria-label` de sección, marca/nombre reducidos un paso, padding de frame/zonas/terminal/output/acciones más estrecho, `min-height` del log 200px, acciones apiladas a ancho completo (≥44px), `overflow-wrap` en etiquetas.
- A8 (2.8, validación de consistencia) ejecutada a nivel de código/SSR: solo tokens de color/tipografía/espaciado (sin hex sueltos fuera de `tokens.css`), Steel restringido a ≥14px/bordes/gráfico, Warning Red solo SKYNET/errores, Rust solo warning, tracking de rótulos unificado a 0.08em, footer con `color-mix` 70% (sin `opacity`), capas/z-index/reduced-motion correctos, todo texto visible localizado. QA visual en navegador real queda para Fase 7.
- A9 (2.9) implementado y verificado: `PuzzleHost` compartido (título, instrucciones, tablero, feedback `role="status"`, pista colapsable accesible con sugerencia visual, acciones vía `ActionList`) y vistas `CircuitBoard` / `RouteGrid` / `PatternGrid` sobre `PuzzleCell` con estados `idle/active/connected/blocked/error` (color + forma + texto, pulso desactivado con reduced-motion, táctiles 44px). Verificado con ruta de preview temporal prerenderizada y eliminada. La lógica de `PuzzleDefinition`, `onMistake`/`onSkip`, pistas tras 3 errores y focus trap se completó en 3.9/3.10 (D-016).
- A10 (2.10) implementado y verificado: `CinematicPlayer` — vídeo silenciado con `preload="none"` + `playsInline`, `poster` obligatorio, letterbox 16:9 `object-fit: contain`, caption con scrim, `BUFFERING FEED…` con `role="status"`, fallback (`fallbackLines` vía `OutputLog` + poster) en error de asset, y con `prefers-reduced-motion` poster + fallback sin reproducción; salto tras 1.5s operable por teclado (`[SALTAR ▸]`/`[SKIP ▸]` desde 3.11). Verificado con ruta de preview temporal prerenderizada y eliminada (muted/preload/poster/caption confirmados en HTML). Cableado con nodos `cinematic` del motor en 3.11 (2026-12-24).
- Pendiente: selector/estado global de idioma (→ 3.12, D-020; antes robustecer typewriter M9). QA visual en navegador real y contraste con CRT activos → Fase 7.

### Tasks

- [x] 2.1 Build the Resistance HQ main environment. *(A1: `HQEnvironment` 3 zonas; contenido provisional hasta Fase 5)*
- [x] 2.2 Implement the main terminal interface. *(A2: `Terminal` + `OutputLog`)*
- [x] 2.3 Implement terminal typography and visual effects. *(A3: typewriter accesible + `CrtOverlay`)*
- [x] 2.4 Build the character information panel. *(A4: `CharacterPanel` + portrait provisional, D-012)*
- [x] 2.5 Implement connection and surveillance indicators. *(A5: `StatusIndicators`; datos del motor en Fase 3, FR-2)*
- [x] 2.6 Implement the contextual action interface (terminal without free commands — D-017). *(A6: `ActionList`; `onSelect` en 6.1)*
- [x] 2.7 Adapt the interface to mobile devices. *(A7: §7 — panel compacto sobre terminal, táctiles ≥44px)*
- [x] 2.8 Validate visual consistency. *(A8: código/SSR; QA navegador → Fase 7)*
- [x] 2.9 Build the shared `PuzzleHost` and the three puzzle views (`CircuitBoard`, `RouteGrid`, `PatternGrid`) — D-016. *(A9; lógica en 3.9/3.10)*
- [x] 2.10 Build the `CinematicPlayer` (muted playback, poster, skip, fallback) — D-014. *(A10; cableado en 3.11)*

**Expected result:** A complete visual interface using provisional character artwork.

---

# PHASE 3 — NARRATIVE ENGINE

**Status:** IN PROGRESS (motor puro 3.1/3.4/3.5/3.6, puente React 3.2/3.3, contrato/validadores de puzzles 3.9, evaluación de finales 3.7, validación de consistencia/transiciones 3.8, integración de puzzles 3.10 e integración de cinemáticas 3.11 implementados y verificados)

**Progress (2026-12-23):**
- 3.1 implementado y verificado: `src/types/narrative.ts` (`NARRATIVE_STATE_VERSION = 1`, `FlagValue`/`FlagSets`/`Condition`/`NarrativeOption`, unión `NarrativeNode` — dialogue/scene/choice/cinematic/puzzle/ending —, `HistoryEntry`, `NarrativeState`); `Speaker` movido a `src/types/content.ts` (dominio) y re-exportado desde `src/types/ui.ts`.
- 3.4/3.6 implementados y verificados (TS puro sin React): `src/engine/graph.ts` (`buildGraph` con error en ids duplicados, `getNode` con error en id desconocido), `src/engine/flags.ts` (`applyFlagSets` inmutable, `matchesCondition` — `equals` omitido = comprueba existencia; `equals: 0` es igualdad —, `areConditionsMet`), `src/engine/actions.ts` + `src/engine/reducer.ts` (`createInitialState`, `createNarrativeReducer`: `ADVANCE`, `CHOOSE_OPTION` indexa el array completo con filtro de condiciones, `PUZZLE_SUCCEEDED`/`PUZZLE_MISTAKE`/`PUZZLE_SKIPPED`; acción no aplicable al nodo o índice inválido → no-op; id desconocido → throw; entrada en `ending` marca `completed`/`reachedEndingId`, añade a `unlockedEndings` sin duplicados y conserva el último capítulo), `src/engine/selectors.ts` (`getCurrentNode`, `getSelectableOptions` devolviendo índices originales). `chosenLabel` sin poblar (agnóstico de idioma; se decide en 3.12). Contador de errores de puzzle (3 → hint) queda en el estado local del componente (3.10).
- 3.5 implementado y verificado: `src/engine/persistence.ts` — `saveNarrativeState`/`loadNarrativeState`/`clearNarrativeState`, clave `reno-exe:narrative`, validación estructural y de versión (JSON corrupto/forma inválida/versión distinta → `null`), SSR-safe (`getStorage` → `undefined`), nunca lanza (entornos bloqueados → `false`/`null`). Migraciones al subir `NARRATIVE_STATE_VERSION` pendientes de definir.
- Tests: `flags.test.ts`, `graph.test.ts`, `reducer.test.ts` (incluye selectors), `persistence.test.ts` — 38 tests nuevos; suite total 9 archivos / 52 tests en verde. `lint`/`typecheck`/`build` en verde.
- 3.2/3.3 implementados y verificados (puente React ↔ motor): `src/state/NarrativeContext.tsx` (`NarrativeProvider` + `useNarrative` con `useReducer`/Context según SPEC §5; guarda en `localStorage` tras cada interacción, sin sobrescribir la partida guardada en el primer render; sin hidratación automática — la recuperación con acción "continuar" es 6.4); `src/components/narrative/narrative-view.ts` (mapeo puro nodo→ `TerminalLineViewModel[]`/`ActionViewModel[]` por tipo: dialogue/scene con altavoz, choice con prompt + opciones seleccionables con índice original, cinematic con caption + `fallbackLines` + continuar, puzzle con prompt/instrucciones + salto provisional hasta 3.10, ending con título + epílogo sin acciones; `resolveNarrativeAction` para ids `narrative:advance`/`narrative:choice:<i>`/`narrative:puzzle-skip`); `src/components/narrative/StoryTerminal.tsx` conectado a `Terminal` (`onSelect` añadido) y cableado en `page.tsx`; `src/data/narrative/index.ts` (`NARRATIVE_GRAPH`, `NARRATIVE_ENTRY_NODE_ID`) + fragmento provisional `src/data/narrative/chapters/ch1.ts` (nodos ch1.1–ch1.8 + `end-preview`, tono del sample §7 de `NARRATIVE.md`, ES/EN; **PROVISIONAL — sustituir al redactar los capítulos completos**, `end-preview` no es final canónico).
- Tests: `narrative-view.test.ts`, `StoryTerminal.test.tsx` — 13 nuevos; suite total 11 archivos / 65 tests en verde. `lint`/`typecheck`/`build` en verde.
- Deuda técnica de este bloque: el log de terminal muestra solo las líneas del nodo actual (historial acumulado → valorar en Fase 6); foco de teclado tras cambiar de nodo (→ 6.5); "Continuar" no espera al typewriter; `PROVISIONAL_STATUS` aún no derivado de flags (FR-2); opciones de elección ocultas por condiciones: cubierto por la regla de opción incondicional y el validador de datos 3.8.
- 3.9 implementado y verificado (contrato + validadores puros, TS sin React): `src/types/puzzle.ts` (`PuzzleKind`, `PuzzleDefinition<TState,TMove>`, config/estado/movimiento de circuit, route y pattern); `src/engine/puzzles/grid.ts` (validación común de rejilla — columnas, rectangular, ids únicos no vacíos — e índice de adyacencia ortogonal); `src/engine/puzzles/circuit.ts` (`createCircuitDefinition`: `path`/`errorCellId`; `extend`/`backtrack`/`reset`; entradas inexistentes o celdas ya en el camino → no-op conservando estado; `blocked` o no adyacente → error sin tocar el camino; resuelto = target en `path`); `src/engine/puzzles/route.ts` (`createRouteDefinition`: `openCellIds`/`flowCellIds`/`triggeredTrapIds`; `toggle`/`reset`; flujo recomputado desde la fuente tras cada toggle y relays desconectados salen del flujo; trampas solo fallan mientras reciben flujo; resuelto = exit en flujo sin trampas); `src/engine/puzzles/pattern.ts` (`createPatternDefinition`: `progress`/`errorCellId`; `activate`/`reset`; secuencia ordenada; celda incorrecta/bloqueada/repetida → error; config rechaza `pattern` vacío, referencias inexistentes, duplicados y celdas `locked`). En las tres: estado resuelto congelado (solo `reset`), fallos recuperables sin bloqueo, configs inválidas lanzan `Error`, factories independientes y sin instancias en `src/data/puzzles/` (→ 3.10).
- Tests: `circuit.test.ts`, `route.test.ts`, `pattern.test.ts` — 36 nuevos; suite total 14 archivos / 101 tests en verde. `lint`/`typecheck`/`build` en verde.
- 3.7 implementado y verificado (evaluación de finales — D-021 aprobada 2026-12-23): `EndingNode.conditions?: Condition[]` en `src/types/narrative.ts`; `src/engine/endings.ts` (`ENDING_DISPATCH_TARGET = 'ending:resolve'`, `resolveEnding(graph, flags)` puro que recorre los nodos `ending` con condiciones en orden de grafo y devuelve la primera coincidencia o `null`, ignorando nodos sin condiciones); `src/engine/reducer.ts` resuelve el destino reservado en `ADVANCE`/`CHOOSE_OPTION`/`PUZZLE_SUCCEEDED`/`PUZZLE_SKIPPED` con los flags ya aplicados (`sets` de la transición incluidos) y lanza `No ending conditions matched the current flags` si no hay coincidencia (fail-fast, estado intacto). Condiciones aprobadas (AND): ALLY = `mutual_survival: true` + `trust_level: 2` (rango 0–2); MARTYR = solo `reno_sacrificed: true`; EXTRACTED = `data_recovered: true` + `reno_down: true`; GHOST = `extraction_failed: true` + `skynet_aware: true`. Prioridad = orden en `src/data/narrative/endings.ts`: ALLY > MARTYR > EXTRACTED > GHOST. IDs canónicos `end-ally`/`end-martyr`/`end-extracted`/`end-ghost` registrados en `NARRATIVE_GRAPH` (`buildGraph(ch1, NARRATIVE_ENDINGS)`). Textos de finales **PROVISIONAL** (ES/EN, pendientes de validación del guion §9.2). Semántica: un `next` directo a un `end-*` entra sin evaluar condiciones (solo el destino reservado resuelve); los flags de puzzle quedan fuera de toda condición.
- Tests: `src/engine/endings.test.ts` (resolver + tabla de prioridad/conflictos + integración reducer para las 4 vías) y `src/data/narrative/endings.test.ts` (IDs/orden, tabla de condiciones, solo flags documentados sin flags de puzzle, alcanzabilidad de los 4 finales, prioridad, textos localizados, registro en el grafo) — 30 nuevos; suite total 16 archivos / 131 tests en verde. `lint`/`typecheck` en verde.
- Deuda técnica de este bloque: textos de finales provisionales; nodos `end-*` canónicos sin transiciones entrantes hasta redactar `ch5` (validador de grafo 3.8 disponible; validación estricta del grafo real pendiente de `ch2`–`ch5`); `end-preview` sigue siendo el final provisional de `ch1`.
- 3.8 implementado y verificado (consistencia narrativa y transiciones — D-022 aprobada 2026-12-23):
  - `src/engine/graph-validation.ts`: `validateNarrativeGraph(graph, { entryNodeId, resolutionTarget?, resolutionChapter?, prohibitedEndingFlags? })` puro y sin importar el catálogo de datos. Detecta `missing-entry`, `dangling-target` (todas las aristas: `next` de dialogue/scene/cinematic, opciones de choice, `onSuccess`/`onSkip` de puzzle), `unreachable-node`, `dead-end-node`, `cycle` (SCC, incluidos self-loops), `empty-choice-options`, `choice-without-unconditional-option`, `missing-ending-conditions`, `prohibited-ending-flag`, y configuración inválida del destino reservado (`resolution-target-missing`/`multiple`/`wrong-node`/`wrong-chapter`). El centinela enlaza con los finales resolubles para alcanzabilidad y camino a final.
  - `src/data/narrative/flags.ts`: catálogo fuente de verdad (`FLAG_DEFINITIONS`: 9 flags narrativos + 3 de consecuencia de puzzle; booleanos y `trust_level` entero 0–2), `PUZZLE_CONSEQUENCE_FLAGS`, `getFlagDefinition`, `isNarrativeFlag`, `isPuzzleConsequenceFlag`, `isValidFlagValue`. El motor no importa este catálogo.
  - `src/data/narrative/validation.ts`: `validateChapterNodes`, `validateEndingNodes`, `validateNarrativeData` (IDs `ch<N>.<seq>`/`end-<slug>` únicos, coherencia `chapter`, `ending-in-chapters`, localización ES/EN no vacía en todos los campos visibles, opciones vacías/incondicionales, condiciones bien formadas, flags conocidos/valores válidos, sets bien formados, finales con condiciones no vacías, flags de puzzle prohibidos en finales, finales canónicos presentes y cierre bidireccional de flags narrativos con exención de consecuencias de puzzle y `checkFlagClosure` opcional).
  - `src/engine/persistence.ts` endurecido: valida estado anidado (flags primitivos boolean/string/número finito, IDs no vacíos, arrays de IDs, entradas de historial con `nodeId`/`at` finito/`chosenLabel` string, `completed` booleano, `reachedEndingId` string no vacío), rechaza estados corruptos sin lanzar y sigue siendo agnóstico al catálogo.
  - Tests: `graph-validation.test.ts` (22), `validation.test.ts` (24), `state-transitions.test.ts` (24: matriz acción × tipo de nodo, índices inválidos/NaN/Infinity, opciones condicionadas, no-op, inmutabilidad, invariantes, final directo sin evaluar condiciones, desbloqueo sin duplicados), `consistency.test.ts` (3: finales reales válidos, `ch1` solo `ending-in-chapters` de `end-preview`, datos reales con `checkFlagClosure: false` solo esa deuda), `persistence.test.ts` (+3) y `endings.test.ts` usando el catálogo — 76 nuevos; suite total 20 archivos / 207 tests en verde. `lint`/`typecheck`/`build` en verde.
  - Deuda técnica: validación estricta del grafo real (`validateNarrativeGraph` sobre `NARRATIVE_GRAPH` y cierre de flags) bloqueada hasta completar `ch2`–`ch5` y retirar `end-preview`; `puzzleId` sin registro/validación (resuelto en 3.10); textos provisionales; `ch1` conserva `end-preview`.
- 3.10 implementado y verificado (nodos `puzzle`, transiciones `onMistake`/`onSkip`, pistas contextuales — D-016):
  - `src/data/puzzles/{types,circuit,route,pattern,index}.ts`: registro con una instancia por mecánica (`circuit-1`, `route-1`, `pattern-1`), configs bilingües y `PuzzleDefinition` creadas por las factories puras; `getPuzzleInstance`/`hasPuzzleInstance`/`PUZZLE_IDS`. `src/data/narrative/validation.ts` valida `puzzleId` no vacío (`invalid-puzzle-id`) y existente en el registro (`unknown-puzzle`).
  - `src/data/narrative/chapters/ch1.ts`: `ch1.2` pasa a nodo `puzzle` con `circuit-1`, `onSuccess.next` → `ch1.3`, `onMistake.sets.alert_raised = true` (sin avanzar) y `onSkip.sets.time_lost = true` → `ch1.3`; prompt/instrucciones/pista ES/EN provisionales. `route-1`/`pattern-1` quedan listos para CH2/CH4.
  - Lógica local sin tocar `NarrativeState` salvo dispatch: `src/components/puzzle/usePuzzleSession.ts` (estado del puzzle, contador de errores local, feedback inmediato, umbral de pista 3, reseteo sin borrar errores), `PuzzleSession.tsx` (acciones `[Reintentar]` y `[Saltar puzzle]`, pista sugerida sin abrirla automáticamente, callbacks `onSolved`/`onMistake`/`onSkip`) y `PuzzleStage.tsx` (selecciona la vista/definición; fallback seguro con salida si falta el registro).
  - Vistas e interacción: `puzzle-view-model.ts` mapea estado del motor a `PuzzleCellViewModel` (camino/error en circuit, flujo/relés/trampas en route, progreso/bloqueadas en pattern); `PuzzleCell` es `button` accesible con `aria-pressed` cuando procede; `CircuitBoard`/`RouteGrid`/`PatternGrid` exponen `onSelect`; celdas no interactivas quedan fuera del foco. `PuzzleHost` añade focus trap con retorno al origen/terminal, `role="status"` para feedback, sugerencia de pista anunciable y `onSelect` hacia `ActionList`.
  - Integración: `StoryTerminal` monta `PuzzleStage` dentro del marco `Terminal` (línea de prompt + contenido); `Terminal` admite hijos y foco de retorno (`tabIndex={-1}`/`data-story-terminal`); `narrative-view` deja el prompt como línea y delega acciones/steps al host. La pista manual sigue en `<details>`; el visitante conserva el control y no hay temporizadores.
  - Tests nuevos (17): `src/data/puzzles/puzzles.test.ts` (3), `puzzle-view-model.test.ts` (3), `PuzzleHost.test.tsx` (2: focus trap/restore y feedback/pista sugerida), `PuzzleStage.test.tsx` (3: route con error/retry/success, pattern y fallback), `StoryTerminal.puzzle.test.tsx` (4: éxito, 3 errores/pista, retry y skip con foco), +1 validación de `puzzleId`, +1 `PuzzleCell` interactivo. Suite total **25 archivos / 224 tests en verde**; `lint`, `typecheck` y `build` en verde.
  - Deuda técnica: textos del puzzle y nodos provisionales; `route-1`/`pattern-1` aún sin nodos en capítulos; `ch1` conserva `end-preview`; la validación estricta del grafo real sigue bloqueada hasta `ch2`–`ch5`.
- 3.11 implementado y verificado (integración de nodos `cinematic` — D-014):
  - `src/components/narrative/{narrative-view.ts,StoryTerminal.tsx}`: `buildTerminalView` delega los nodos `cinematic` (sin líneas ni acciones en el log principal); `buildCinematicFallbackLines` mapea `fallbackLines` a líneas `SYSTEM` con ids estables; `StoryTerminal` monta `CinematicPlayer` con `key={currentNode.id}`, `autoPlay` y `onSkip` → `ADVANCE`. `Terminal` omite `OutputLog` cuando no hay líneas, evitando estado vacío y duplicados de caption/fallback. Sin cambios en el reducer ni autoavance.
  - `src/components/cinematic/CinematicPlayer.tsx` (+ CSS): un único salto `[SALTAR ▸]`/`[SKIP ▸]` localizado tras 1.5s; temporizador reiniciado al cambiar `media.src` y por `key` entre nodos; botón anclado al borde superior derecho del marco (sin solaparse con `OutputLog` en fallback); `poster` fallido se oculta tras error; reduced-motion sigue mostrando póster + fallback sin montar vídeo; grupo accesible `Cinemática`/`Cinematic`.
  - `src/data/narrative/validation.ts`: `validateMediaAsset` con `invalid-media-asset` para `media` no objeto y campos `media.kind` (`video`/`image`), `media.src`, `media.poster` y `media.alt` bilingüe.
  - Tests nuevos (14): `CinematicPlayer.test.tsx` (6: vídeo, imagen, error de vídeo/póster, error de imagen, reduced-motion, labels/reset de timer), `StoryTerminal.cinematic.test.tsx` (6: render sin duplicados, fin de vídeo sin autoavance, salto por teclado tras 1.5s + continuidad/persistencia, fallback por error, reduced-motion, reset entre nodos), `narrative-view.test.ts` (+1 neto) y `validation.test.ts` (+1). Suite total **27 archivos / 238 tests en verde**; `lint`, `typecheck` y `build` en verde.
  - Deuda técnica: sin nodos `cinematic` en capítulos (`ch1` no se modifica); assets inexistentes (D-015 PROPOSED, `public/cinematics/` solo `.gitkeep`); QA visual/AA con CRT y navegador real → Fase 7; textos provisionales.

### Tasks

- [x] 3.0 Configure Vitest + Testing Library. *(D-005/D-019; 2026-12-22: Vitest 5.1 + jsdom + `@vitejs/plugin-react` + Testing Library (react/jest-dom/user-event); `vitest.config.mts` con alias `@`, setup con cleanup y mock de `matchMedia`; scripts `test`/`test:watch`; suite de humo: 5 archivos, 14 tests — CrtOverlay, EmptyState, StatusIndicators, PuzzleCell, useTypewriter — `lint`/`typecheck`/`build`/`test` en verde)*
- [x] 3.1 Define the narrative data structures. *(`src/types/narrative.ts`; `Speaker` en `content.ts`; 2026-12-23)*
- [x] 3.2 Implement dialogue rendering. *(`narrative-view.ts` + `StoryTerminal` sobre `OutputLog`; content provisional en `chapters/ch1.ts`; 2026-12-23)*
- [x] 3.3 Implement interactive choices. *(`ActionList` con opciones filtradas por condiciones e índices originales; `CHOOSE_OPTION`; 2026-12-23)*
- [x] 3.4 Implement narrative state management. *(`src/engine/reducer.ts` + `actions.ts` + `selectors.ts`; 2026-12-23)*
- [x] 3.5 Implement persistent consequences between chapters. *(`src/engine/persistence.ts` localStorage versionado; 2026-12-23)*
- [x] 3.6 Implement conditional narrative transitions. *(`src/engine/flags.ts` + filtro en reducer/selectors; 2026-12-23)*
- [x] 3.7 Implement multiple endings. *(`src/engine/endings.ts` + `src/data/narrative/endings.ts` + destino reservado `ending:resolve` en reducer; prioridad ALLY > MARTYR > EXTRACTED > GHOST; 2026-12-23; D-021)*
- [x] 3.8 Test narrative consistency and state transitions. *(`src/engine/graph-validation.ts`, `src/data/narrative/{flags,validation}.ts`, endurecimiento de `src/engine/persistence.ts`, tests de grafo/datos/transiciones/consistencia; 2026-12-23; D-022)*
- [x] 3.9 Define the shared puzzle contract (`PuzzleDefinition`) and pure validators for the three mechanics (circuit, route, pattern) — D-016. *(`src/types/puzzle.ts` + `src/engine/puzzles/{grid,circuit,route,pattern}.ts`; configs/tests inline; sin integración narrativa ni cambios en componentes; 2026-12-23)*
- [x] 3.10 Implement `puzzle` nodes with `onMistake` / `onSkip` transitions and contextual hints (auto-suggested after 3 mistakes, visitor keeps control). *(`src/data/puzzles/`, validación de `puzzleId`, `ch1.2` con `circuit-1`, `usePuzzleSession`/`PuzzleSession`/`PuzzleStage`, tableros interactivos, `PuzzleHost` con focus trap y pista sugerida, integración en `StoryTerminal`; 17 tests nuevos; 2026-12-23)*
- [x] 3.11 Implement `cinematic` nodes with mandatory fallback text and reduced-motion support — D-014. *(`CinematicPlayer` integrado en `StoryTerminal` con key por nodo, `onSkip` único tras 1.5s, labels localizados, validación `MediaAsset`, tests unitarios/integración; 2026-12-24)*
- [ ] 3.12 Implement global language state and selector (persisted, FR-20/FR-21). *(D-020; antes: robustecer typewriter M9)*

**Expected result:** A functional branching narrative independent of the visual components.

---

# PHASE 4 — CHARACTER INTEGRATION

**Status:** PENDING

### Tasks

- [ ] 4.1 Integrate approved Reno artwork.
- [ ] 4.2 Implement Reno dialogue and character presentation.
- [ ] 4.3 Integrate approved SKYNET artwork and visual identity.
- [ ] 4.4 Implement SKYNET interventions.
- [ ] 4.5 Implement visual changes during character interactions.
- [ ] 4.6 Validate character consistency.
- [ ] 4.7 Produce and validate the first Reno cinematic clip (D-015 gate before any further asset production).

**Approval gate:** Definitive character artwork and important personality decisions require human approval.

**Expected result:** Both characters integrated into the narrative experience.

---

# PHASE 5 — PROFESSIONAL PORTFOLIO

**Status:** PENDING

### Tasks

- [ ] 5.1 Implement the professional profile.
- [ ] 5.2 Implement the CV section.
- [ ] 5.3 Implement project navigation.
- [ ] 5.4 Build reusable technical project presentations.
- [ ] 5.5 Integrate approved project information.
- [ ] 5.6 Implement skills and experience sections.
- [ ] 5.7 Implement contact information.
- [ ] 5.8 Validate access to professional information without completing the story.

**Expected result:** A complete professional portfolio integrated into the narrative interface.

---

# PHASE 6 — NAVIGATION AND USER EXPERIENCE

**Status:** PENDING

### Tasks

- [ ] 6.1 Implement contextual navigation actions (selectable terminal options — D-017).
- [ ] 6.2 Implement contextual help and interaction onboarding (puzzles included).
- [ ] 6.3 Implement navigation between portfolio sections.
- [ ] 6.4 Implement narrative continuation and progress recovery.
- [ ] 6.5 Validate keyboard navigation.
- [ ] 6.6 Validate mobile interactions.
- [ ] 6.7 Improve loading, error and empty states.

**Expected result:** A coherent and accessible user experience.

---

# PHASE 7 — QUALITY ASSURANCE

**Status:** PENDING

### Tasks

- [ ] 7.1 Run the complete test suite.
- [ ] 7.2 Validate the production build.
- [ ] 7.3 Test all narrative branches.
- [ ] 7.4 Validate persistent consequences.
- [ ] 7.5 Check desktop and mobile layouts.
- [ ] 7.6 Check accessibility and usability.
- [ ] 7.7 Fix identified defects.
- [ ] 7.8 Perform a final technical review.
- [ ] 7.9 Verify puzzle paths: success, mistake, skip — no dead ends (D-016).
- [ ] 7.10 Verify cinematic fallbacks and reduced-motion behaviour (D-014).

**Expected result:** A stable and functional MVP.

---

# PHASE 8 — DEPLOYMENT AND DELIVERY

**Status:** PENDING

### Tasks

- [ ] 8.1 Prepare production configuration.
- [ ] 8.2 Review environment variables and secrets.
- [ ] 8.3 Prepare deployment instructions.
- [ ] 8.4 Present deployment options.
- [ ] 8.5 Obtain human approval before public deployment.
- [ ] 8.6 Deploy the approved version.
- [ ] 8.7 Document the final application architecture.

**Expected result:** A deployed and professionally presentable portfolio.

---

# AUTONOMOUS EXECUTION RULES

1. Execute tasks in dependency order.
2. Do not skip approval gates.
3. Do not implement tasks outside the approved scope.
4. A task may be divided into smaller implementation tasks when necessary.
5. Update task status after implementation and verification.
6. Never mark a task as completed without validating its result.
7. If a task is blocked, document the reason and continue only with independent approved tasks.
8. Keep Git changes small and traceable.
9. Maintain consistency with AGENTS.md.
10. Request human approval whenever a strategic decision is required.

## TASK STATUS DEFINITIONS

- PENDING: Not started.
- IN PROGRESS: Currently being implemented.
- BLOCKED: Waiting for information or approval.
- IMPLEMENTED: Code or documentation has been created.
- VERIFIED: Implementation has passed the relevant validation.
- APPROVED: Human approval has been received.

## CURRENT EXECUTION RULE

The project is in PHASE 3 (NARRATIVE ENGINE), authorized to continue with the approved roadmap.

Approved and binding: D-001…D-010 (incl. D-010b), D-009 (structure level), D-013 (with amendments), D-014 (concept), D-016, D-017, D-018, D-019, D-020, D-021, D-022 (see DECISIONS.md).

Remaining gates: D-015 (PROPOSED — media asset production and clip budget), D-011 (BLOCKED — professional content for Phase 5), D-012 (BLOCKED — definitive artwork for Phase 4); validación del propietario del tono del guion cuando se redacten los capítulos completos (NARRATIVE.md §9.2).