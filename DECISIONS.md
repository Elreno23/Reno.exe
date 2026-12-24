# DECISIONS.md — RENO.EXE

Registro de decisiones arquitectónicas y estratégicas. Estados: `PROPOSED` / `APPROVED` / `IMPLEMENTED` / `VERIFIED` / `BLOCKED` / `TECHNICAL DEBT`.

| ID | Decisión | Estado | Notas |
|---|---|---|---|
| D-001 | Stack: Next.js (App Router) + TypeScript + React; deploy objetivo sitio estático | APPROVED | Aprobación humana 2026-12-21. Alternativas descartadas: Vite, Astro, CRA |
| D-002 | Estado narrativo: `useReducer` + Context, reducer puro testeable sin UI | APPROVED | Aprobación humana 2026-12-21. Descartadas Zustand y Redux Toolkit por alcance |
| D-003 | Persistencia: `localStorage` con campo `version`; sin backend | APPROVED | Aprobación humana 2026-12-21. Alineado con restricciones MVP |
| D-004 | Estilos: CSS Modules + tokens CSS custom properties; Framer Motion limitado a 2–3 usos | APPROVED | Aprobación humana 2026-12-21. Descartado Tailwind |
| D-005 | Testing: Vitest + Testing Library (+ Playwright E2E opcional mínimo) | APPROVED | Aprobación humana 2026-12-21 |
| D-006 | Idioma de la experiencia: **bilingüe español + inglés** (selector de idioma persistido) | APPROVED | Aprobada con modificación 2026-12-21: sustituye "idioma único español". Implementación: strings localizados (`LocalizedText {es,en}`), ver SPEC §5.1 y FR-20 |
| D-007 | Modelo narrativo refinado: `conditions[]` + `onEnter`, SKYNET como nodos `scene` con `effect`, `ending.achievement`; `lines` como `LocalizedText[]` | APPROVED | Aprobación humana 2026-12-21; `LocalizedText` añadido por D-006 |
| D-008 | Estructura de carpetas y separación `engine/` / `data/` / `components/` | APPROVED | Aprobación humana 2026-12-21 |
| D-009 | Estructura narrativa: 5 capítulos (`LA SEÑAL`, `EXTRACCIÓN`, `EMBOSCADA`, `EL PUENTE`, `RESOLUCIÓN`) con distribución de interacciones aprobada (CH1 circuitos · CH2 rutas · CH3 acción cinematográfica + decisión · CH4 patrones · CH5 resolución) + 4 finales | APPROVED | Aprobada en cuanto a estructura (2026-12-21). Diálogos, escenas, decisiones y condiciones de finales siguen revisables |
| D-010 | Identidad de Reno v2: reno antropomórfico con estética de héroe de acción 80s (Terminator / Duke Nukem / Johnny Silverhand); personalidad chula, sarcástica, gamberra y antisistema; visual según NARRATIVE.md §3.2 | APPROVED | Aprobación humana 2026-12-21. Tratamiento de SKYNET aprobado aparte (D-010b); implante ocular en Rust Orange |
| D-010b | Tratamiento de SKYNET: sistema distribuido; manifestación física mediante máquinas industriales de silueta angular y ópticas rojas; presencia ambiental por corrupción de interfaces; mensajes breves, impersonales y protocolarios; sin conversaciones, negociaciones, provocaciones ni monólogos; ignora las provocaciones de Reno; amenaza por acciones y consecuencias; nunca monopoliza la pantalla ni inutiliza controles | APPROVED | Aprobación humana 2026-12-21. Los errores de puzzle pueden incrementar su atención (`alert_raised`) sin condicionar finales |
| D-011 | Contenido profesional real (perfil, CV, proyectos, contacto) | BLOCKED | Pendiente de datos del propietario; necesario para Fase 5 |
| D-012 | Artwork definitivo de Reno y SKYNET | BLOCKED | Gate propio de Fase 4 |
| D-013 | Design System: paleta fija con reserva de Warning Red (SKYNET/errores) y Rust Orange para el implante de Reno; IBM Plex Mono + Space Grotesk; tokens de movimiento (duraciones/easings); mapa completo de capas incluyendo `CinematicPlayer`, scanlines y controles; presupuesto de animación por transición; contraste medido con efectos CRT activos; `prefers-reduced-motion` en todos los efectos; gestión de foco en `PuzzleHost`; `aria-live` por línea completa; estados generales de carga/error/vacío; convenciones de terminal contextual; puzzles adaptados a móvil; cinemáticas 16:9 respetando la proporción original | APPROVED | Aprobada con enmiendas (2026-12-21). Regla adicional: los efectos CRT nunca comprometen legibilidad, accesibilidad o interacción |
| D-014 | Nodo `cinematic`: assets pre-renderizados (vídeo/imagen) con `poster`, reproducción silenciada, salto por teclado, `fallbackLines` obligatorias y soporte `prefers-reduced-motion` | APPROVED | Aprobado como concepto arquitectónico (2026-12-21). La producción de vídeos NO está autorizada aún. Implementado y verificado en 3.11 (2026-12-24): `CinematicPlayer` integrado en `StoryTerminal`, fallback/reduced-motion, salto localizado tras 1.5s y validación de `MediaAsset`; assets siguen pendientes de D-015 |
| D-015 | Pipeline de assets cinematográficos (ComfyUI): ≤8 clips, ≤3–6s, presupuesto ≤25–35 MB, aprobación del primer vídeo antes de producir el resto | PROPOSED | El propietario decide POSPONER (2026-12-22): se trabaja con fallbacks hasta tener artwork; no producir vídeos |
| D-016 | Arquitectura de puzzles: nodo `puzzle` integrado al grafo, `PuzzleDefinition` + validadores puros, estado transitorio local, `PuzzleHost` compartido + 3 vistas (`CircuitBoard`, `RouteGrid`, `PatternGrid`); mecánicas: conectar circuitos (CH1), redirigir red (CH2), reconstruir patrones (CH4) | APPROVED | Aprobada con ajustes (2026-12-21): `onMistake` en lugar de `onFail`, sin límite de intentos, equivocarse ≠ abandonar, `onSkip` continúa con consecuencias, pistas automáticas tras 3 errores con control del visitante, sin temporizadores obligatorios (30–60s = objetivo de diseño); los puzzles no condicionan finales. Implementado y verificado en 3.9 (contrato/validadores) y 3.10 (registro, nodos, pistas, transiciones y focus trap; 2026-12-23) |
| D-017 | Terminal sin comandos libres: identidad CRT mantenida, navegación del portafolio mediante opciones seleccionables y acciones contextuales, operables con teclado y ratón, respuestas con estética de terminal | APPROVED | Aprobación humana 2026-12-21. Revise FR-3–FR-5 de SPEC.md |
| D-018 | Tratamiento cromático de cinemáticas: color original con corrección controlada; identidad de facción mediante elementos de interfaz (verde Resistencia / rojo SKYNET); duotono reservado a vigilancia, archivos recuperados y material de interfaz con justificación narrativa; sin filtros globales que alteren a Reno | APPROVED | Aprobada 2026-12-21 junto con D-013 |
| D-019 | Configurar Vitest + Testing Library antes de desarrollar el motor narrativo (Fase 3) | APPROVED | Decisión del propietario 2026-12-22; habilita tests de grafo/motor/puzzles (D-005) |
| D-020 | Idioma global (estado + selector, FR-20/FR-21) se implementa en Fase 3; el hook typewriter debe robustecerse (M9) antes del selector. Primitiva compartida de cabecera (M10) pospuesta salvo que bloquee desarrollo | APPROVED | Decisión del propietario 2026-12-22 |
| D-021 | Evaluación de finales: `EndingNode.conditions` (AND, `Condition` existente), prioridad fija `ALLY > MARTYR > EXTRACTED > GHOST` (orden del array en `src/data/narrative/endings.ts`), `MARTYR` = solo `reno_sacrificed`, destino reservado `ending:resolve` en el último nodo de `ch5`, fail-fast si ningún final coincide; flags de puzzle excluidos de toda condición | APPROVED | Aprobación humana 2026-12-23 (puntos 1–4 de la auditoría 3.7). Implementado y verificado en 3.7 (2026-12-23) |
| D-022 | Validación de consistencia y transiciones (3.8): infraestructura de validación de grafo/datos independiente de capítulos futuros; toda elección con al menos una opción incondicional; `alert_raised`/`damage_taken`/`time_lost` exentos de «cada flag establecido condiciona algo» y prohibidos en condiciones de final; `src/data/narrative/flags.ts` como catálogo fuente de verdad de tipos/rangos/clasificación sin que el motor lo importe; validación de IDs/localización/condiciones/valores y endurecimiento estructural de `persistence.ts` sin rediseñar persistencia ni añadir dependencias | APPROVED | Aprobación humana 2026-12-23 (puntos 1–5 de la auditoría 3.8). Implementado y verificado en 3.8 (2026-12-23). Deuda: validación estricta del grafo real y cierre de flags hasta completar `ch2`–`ch5` |

## Approval gate

**Gate 0.8 — CERRADO (2026-12-21).** Fase 0 completada. Aprobados y vinculantes: D-001…D-010 (D-009 en cuanto a estructura; D-010b SKYNET), D-013 (con enmiendas), D-014 (concepto), D-016, D-017, D-018.

**Fuera del gate, pendientes/bloqueados:**
- D-015 — PROPOSED: validación del primer vídeo de Reno antes de cerrar pipeline y presupuesto de clips.
- D-011 — BLOCKED: contenido profesional real (Fase 5).
- D-012 — BLOCKED: artwork definitivo de Reno y SKYNET (Fase 4).

**Revisables (dentro de D-009):** diálogos, escenas, decisiones y condiciones de los finales.

**Nota de trazabilidad:** la actualización de `ROADMAP.md` (tarea 0.8, estado del gate y tareas derivadas) queda pendiente de autorización; en la ronda del 2026-12-21 solo se autorizaron `DESIGN_SYSTEM.md`, `NARRATIVE.md` y `DECISIONS.md`.

## Traceability

- Informe de análisis de Fase 0 (conversación, 2026-12-21): origen de D-001…D-008, D-013.
- `SPEC.md` §5.1: contrato técnico de D-007, D-014 y D-016.
- `NARRATIVE.md`: origen de D-009, D-010.
- Propuesta de interacciones y replanteamiento narrativo (conversación, 2026-12-21): origen de D-009 (estructura), D-014, D-016, D-017.
- Revisión del gate 0.8 (conversación, 2026-12-21): origen de D-018 y enmiendas de D-013.
- Auditoría de finales múltiples (tarea 3.7, conversación 2026-12-23): origen de D-021.
- Auditoría de consistencia narrativa y transiciones (tarea 3.8, conversación 2026-12-23): origen de D-022.
- Auditoría e implementación de nodos `cinematic` (tarea 3.11, conversación 2026-12-24): integración de `CinematicPlayer`, fallback/reduced-motion y validación de `MediaAsset` (D-014).
