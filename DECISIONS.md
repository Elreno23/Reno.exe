# DECISIONS.md — RENO.EXE

Registro de decisiones arquitectónicas y estratégicas. Estados: `PROPOSED` / `APPROVED` / `IMPLEMENTED` / `VERIFIED` / `BLOCKED` / `TECHNICAL DEBT`.

| ID | Decisión | Estado | Notas |
|---|---|---|---|
| D-001 | Stack: Next.js (App Router) + TypeScript + React; deploy objetivo sitio estático | PROPOSED | Informe Fase 0 §3.1. Alternativas descartadas: Vite, Astro, CRA |
| D-002 | Estado narrativo: `useReducer` + Context, reducer puro testeable sin UI | PROPOSED | §3.2. Descartadas Zustand y Redux Toolkit por alcance |
| D-003 | Persistencia: `localStorage` con campo `version`; sin backend | PROPOSED | §3.3. Alineado con restricciones MVP |
| D-004 | Estilos: CSS Modules + tokens CSS custom properties; Framer Motion limitado a 2–3 usos | PROPOSED | §3.4. Descartado Tailwind |
| D-005 | Testing: Vitest + Testing Library (+ Playwright E2E opcional mínimo) | PROPOSED | Requiere aprobar dependencias |
| D-006 | Idioma de la experiencia: español por defecto (i18n fuera del MVP) | PROPOSED | Confirmar el propietario |
| D-007 | Modelo narrativo refinado: `conditions[]` + `onEnter`, SKYNET como nodos `scene` con `effect`, `ending.achievement` | PROPOSED | Incorpora correcciones del informe de Fase 0; definido en SPEC §5.1 |
| D-008 | Estructura de carpetas y separación `engine/` / `data/` / `components/` | PROPOSED | Informe Fase 0 §4 |
| D-009 | Estructura narrativa: 5 capítulos + 4 finales (`ALLY`, `EXTRACTED`, `MARTYR`, `GHOST`) | PROPOSED | `NARRATIVE.md` §4, §6. Nivel 3 |
| D-010 | Identidad de Reno v2: reno antropomórfico con estética de héroe de acción 80s (Terminator / Duke Nukem / Johnny Silverhand); personalidad chula, sarcástica, gamberra y antisistema; visual según NARRATIVE.md §3.2 | APPROVED | Aprobación humana 2026-12-21. El tratamiento de SKYNET permanece PROPOSED (ver D-010b) |
| D-010b | Tratamiento de SKYNET: presencia impersonal, mensajes de sistema fríos, sin diálogo | PROPOSED | NARRATIVE.md §3 |
| D-011 | Contenido profesional real (perfil, CV, proyectos, contacto) | BLOCKED | Pendiente de datos del propietario; necesario para Fase 5 |
| D-012 | Artwork definitivo de Reno y SKYNET | BLOCKED | Gate propio de Fase 4 |
| D-013 | Design System: paleta fija, IBM Plex Mono + Space Grotesk, budget de efectos | PROPOSED | `DESIGN_SYSTEM.md` |

## Pending approval gate

**Gate 0.8:** aprobar en bloque D-001…D-010 y D-013. Tras la aprobación, sus estados pasan a `APPROVED` y las tareas 0.1–0.8 de `ROADMAP.md` se cierran, habilitando la Fase 1.

## Traceability

- Informe de análisis de Fase 0 (conversación, 2026-12-21): origen de D-001…D-008, D-013.
- `SPEC.md` §5.1: contrato técnico de D-007.
- `NARRATIVE.md`: origen de D-009, D-010.
