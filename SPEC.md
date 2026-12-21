# SPEC.md — RENO.EXE

## 1. Overview

RENO.EXE — THE LAST DEVELOPER es un portafolio interactivo narrativo ambientado en un mundo post-apocalíptico donde una resistencia humana combate contra SKYNET. El visitante interactúa mediante una terminal retro-futurista, dialoga con el personaje Reno, sufre intervenciones de SKYNET, toma decisiones con consecuencias persistentes y alcanza uno de varios finales.

La experiencia funciona simultáneamente como portafolio profesional: la información de perfil, CV, proyectos y contacto es accesible en todo momento, con o sin narrativa completada.

**Status:** DRAFT — pendiente de aprobación humana (gate 0.8).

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

### 4.2 Terminal interactiva

- FR-3. La terminal acepta comandos de texto con historial de navegación (↑/↓).
- FR-4. Comando `help` lista los comandos disponibles.
- FR-5. Comandos de navegación: `profile`, `cv`, `projects`, `project <id>`, `contact`, `continue`, `reset`, `clear`.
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

- FR-14. Perfil profesional, CV (experiencia, formación, skills), proyectos y contacto accesibles por ruta directa y por comando de terminal.
- FR-15. El acceso a la información profesional no requiere completar la narrativa.
- FR-16. Los proyectos usan una plantilla reutilizable alimentada por datos estructurados.

### 4.5 Navegación y UX

- FR-17. Navegación completa por teclado (terminal, elecciones, secciones).
- FR-18. Progreso narrativo recuperable al recargar (`continue`).
- FR-19. Estados de carga, vacío y error definidos donde aplique.

### 4.6 Idioma (D-006, aprobada con modificación)

- FR-20. La experiencia es bilingüe: español e inglés, seleccionable por el visitante.
- FR-21. El idioma elegido se persiste en `localStorage` y se aplica a narrativa, portafolio e interfaz de terminal.
- FR-22. Todo texto de contenido narrativo y portafolio se define como `LocalizedText { es, en }` en los archivos de datos; el motor no distingue idiomas.

## 5. Technical specification

- Stack: Next.js (App Router), TypeScript, React 18+, CSS Modules + tokens CSS, Framer Motion (solo transiciones justificadas).
- Estado narrativo: `useReducer` + Context; reducer puro testeable sin UI.
- Persistencia: `localStorage` con `version`; hidratación tras mount para evitar mismatch SSR.
- Datos narrativos: grafo dirigido de nodos tipados en `src/data/narrative/`.
- Motor: `src/engine/` — `reducer.ts`, `actions.ts`, `selectors.ts`, `persistence.ts`, `graph.ts`. Sin dependencia de React.
- Testing: Vitest + Testing Library (PROPOSED). Ver `DECISIONS.md` D-007.
- Deploy objetivo: sitio estático (`output: 'export'` opcional), sin features de servidor.

### 5.1 Modelo narrativo (refinado, incorpora correcciones del informe de Fase 0 y D-006)

```ts
type ChapterId = string;   // 'ch1' | 'ch2' | ...
type NodeId = string;      // 'ch2.3' etc.
type EndingId = string;    // 'end-ally', ...
type Language = 'es' | 'en';
type LocalizedText = { es: string; en: string };  // D-006: todo contenido bilingüe

type Condition = { flag: string; equals?: boolean | number | string };

type NarrativeOption = {
  label: LocalizedText;
  next: NodeId | EndingId;
  sets?: Record<string, boolean | number | string>;
  conditions?: Condition[];   // opción visible/solo si se cumple
};

type NarrativeNode =
  | { kind: 'dialogue'; id: NodeId; chapter: ChapterId;
      speaker: 'reno' | 'skynet' | 'system';
      lines: LocalizedText[];
      onEnter?: Record<string, boolean | number | string>;
      next: NodeId | EndingId }
  | { kind: 'scene'; id: NodeId; chapter: ChapterId;
      effect: 'skynet' | 'alert' | 'calm';
      lines: LocalizedText[];
      onEnter?: Record<string, boolean | number | string>;
      next: NodeId | EndingId }
  | { kind: 'choice'; id: NodeId; chapter: ChapterId;
      prompt: LocalizedText;
      options: NarrativeOption[] }
  | { kind: 'ending'; id: EndingId;
      title: LocalizedText;
      epilogue: LocalizedText[];
      achievement?: string };
```

Nota D-006: el motor, el estado y la persistencia son agnósticos del idioma; el idioma activo es estado de UI (persistido aparte) y solo afecta a la presentación. Los flags (`identity_honest`, `trust_level`, …) nunca contienen texto localizado.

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

- `src/data/narrative/chapters/*.ts`: un archivo por capítulo, exporta `NarrativeNode[]`.
- `src/data/narrative/endings.ts`: todos los finales.
- `src/data/portfolio/profile.ts | projects.ts | skills.ts | contact.ts`: contenido profesional real (pendiente del propietario).
- `src/data/commands.ts`: registro de comandos (nombre, descripción, handler id).

## 7. Acceptance criteria (MVP)

1. Build de producción sin errores; lint limpio.
2. Suite de tests verde: motor, grafo (sin huérfanos, todos los caminos → ending), persistencia, datos.
3. Recorrido completo jugable en desktop y móvil, con teclado.
4. Información profesional accesible sin narrativa (FR-15).
5. Al menos 3 finales alcanzables y verificables por test.
6. Contraste AA en toda la interfaz.
7. Contenido completo en español e inglés (FR-20–FR-22), sin textos sin traducir.
