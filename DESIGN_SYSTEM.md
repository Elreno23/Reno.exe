# DESIGN_SYSTEM.md — RENO.EXE

## 1. Identity

Estética terminal retro-futurista de los años 80/90: CRT monocromático, fósforo verde sobre obsidiana, tipografía monoespaciada, jerarquía funcional. Los efectos visuales existen para reforzar la narrativa, nunca para decorar por encima de la legibilidad.

**Status:** PROPOSED — pendiente de aprobación (gate 0.8).

## 2. Color palette

| Token | Valor | Uso |
|---|---|---|
| `--color-obsidian` | `#0B0D0E` | Fondo global, superficies |
| `--color-terminal` | `#9DFF6A` | Texto principal de terminal, acentos activos, éxito |
| `--color-danger` | `#FF3038` | SKYNET, alertas, errores, amenaza |
| `--color-rust` | `#E87532` | Advertencias, SKYNET secundario, CTA destacados |
| `--color-steel` | `#747D82` | Texto secundario, metadatos, bordes apagados |
| `--color-phosphor` | `#D7E0D9` | Texto de lectura prolongada (portafolio, CV), brillo máximo |

### Reglas de color

1. Terminal Green es el color de identidad del sistema de la Resistencia; Phosphor White para bloques largos de texto (legibilidad).
2. Warning Red queda **reservado** a SKYNET y estados de error. Nunca decorativo.
3. Rust Orange indica advertencia o peligro intermedio.
4. Durante una intervención de SKYNET el frame conmuta a `data-theme="skynet"`: Terminal Green y Phosphor se sustituyen visualmente por Warning Red/Rust mediante tokens alternos, sin reescribir estilos por componente.
5. Contraste mínimo AA en toda combinación texto/fondo. Se verificará con herramienta automática en Fase 7.

## 3. Typography

| Token | Valor | Uso |
|---|---|---|
| `--font-mono` | `IBM Plex Mono` (400/500/700) | Terminal, outputs, elecciones, metadatos, títulos técnicos |
| `--font-display` | `Space Grotesk` (400/500/700) | Títulos de sección del portafolio, encabezados de pantalla |

- Carga vía `next/font`, sin FOUT visible en la terminal.
- Escala tipográfica (desktop): 0.8125 / 0.875 / 1 / 1.125 / 1.5 / 2.25rem. Móvil reduce un paso las titulares.
- `line-height` mínimo 1.5 en párrafos de lectura; 1.2 en titulares.

## 4. Spacing, radius, z-index

- Escala de espaciado: `--space-1..6` = 4 / 8 / 12 / 16 / 24 / 40 px.
- Radius: `0` por defecto (estética terminal); `4px` solo en inputs y botones.
- Z-index: `base 0 · raised 10 · overlay 100 · skynet 200 · toast 300`.

## 5. Visual effects (budget-controlled)

| Efecto | Implementación | Regla |
|---|---|---|
| Scanlines CRT | Pseudoelemento con gradiente repetido sobre `EnvironmentFrame` | Sutil (opacidad ≤ 0.06), siempre activo |
| Flicker | Animación CSS de opacidad en el frame | Desactivada con `prefers-reduced-motion` |
| Typewriter | JS en `OutputLog` | Respeta `prefers-reduced-motion`; texto completo presente en DOM para lectores de pantalla |
| Glitch SKYNET | CSS (clip-path) en `SkynetIntervention` | Solo en nodos `scene` con `effect: 'skynet'` |
| Framer Motion | Transición entre capítulos y entrada de intervención | Máximo 2–3 usos; resto CSS |

**Límite duro:** ningún efecto puede reducir el contraste efectivo del texto por debajo de AA ni bloquear la interacción por teclado.

## 6. Component patterns

- **Botones/elecciones:** borde 1px Terminal Green, fondo transparente; hover invierte (fondo verde, texto obsidiana). Focus visible: outline 2px Phosphor.
- **Inputs de terminal:** fondo transparente, caret verde, sin decoración.
- **Paneles:** borde 1px Steel al 40%, fondo Obsidiana +2% luminosidad.
- **Indicadores de estado:** punto + etiqueta mono uppercase 11px con tracking 0.08em.
- **Estados:** cada componente interactivo define default / hover / focus / disabled / loading.

## 7. Responsive

- Breakpoint principal: `880px`.
- Desktop: grid de tres zonas (entorno/portafolio · terminal · panel de personaje).
- Móvil: columna única, terminal prioritaria; panel de personaje compacto sobre la terminal; indicadores de estado en fila superior comprimida.
- Objetivos táctiles ≥ 44px en móvil.

## 8. Accessibility

- Navegación 100% por teclado; orden de foco lógico (terminal → elecciones → secciones).
- `aria-live="polite"` en el output de terminal y en el diálogo.
- Elecciones como elementos focusable con `role` de grupo de opciones; Enter/Espacio activan.
- `prefers-reduced-motion` desactiva flicker, typewriter instantáneo y transiciones.
- Contraste AA verificado automáticamente (Fase 7).
