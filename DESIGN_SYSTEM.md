# DESIGN_SYSTEM.md — RENO.EXE

## 1. Identity

Estética terminal retro-futurista de los años 80/90: CRT monocromático, fósforo verde sobre obsidiana, tipografía monoespaciada, jerarquía funcional. Los efectos visuales existen para reforzar la narrativa, nunca para decorar por encima de la legibilidad. La interfaz es monocromática; las cinemáticas conservan su color original con corrección controlada (§10.1).

**Status:** APPROVED (D-013, 2026-12-21) — con enmiendas incorporadas.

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
2. Warning Red queda **reservado** a SKYNET, amenazas y errores. Nunca decorativo.
3. Rust Orange indica advertencia o peligro intermedio. El implante ocular de Reno es **Rust Orange**, nunca Warning Red.
4. Durante una intervención de SKYNET el frame conmuta a `data-theme="skynet"`: Terminal Green y Phosphor se sustituyen visualmente por Warning Red/Rust mediante tokens alternos, sin reescribir estilos por componente.
5. Steel Grey: uso restringido a bordes, separadores y texto ≥14px; para metadatos pequeños usar Phosphor al 70%. Su contraste sobre obsidiana (~4.6:1) es insuficiente para texto de 11px.
6. Contraste mínimo AA en toda combinación texto/fondo, medido **con los efectos CRT activos** (scanlines incluidas). Se verificará con herramienta automática en Fase 7.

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
- Radius: `0` por defecto (estética terminal); `4px` solo en botones y controles interactivos.
- Capas (z-index): `base 0 · raised 10 · terminal 20 · cinematic-media 100 · crt-overlay 110 · cinematic-controls 120 · skynet 200 · toast 300`. Scanlines y vignette (110) siempre por encima del vídeo (100) y por debajo de los controles (120); los overlays decorativos usan `pointer-events: none`.

## 5. Motion tokens and effects (budget-controlled)

### 5.1 Motion tokens

| Token | Valor | Uso |
|---|---|---|
| `--motion-fast` | 120ms | Hover, focus, feedback de estado |
| `--motion-base` | 200ms | Aparición de opciones y paneles |
| `--motion-slow` | 320ms | Transición entre capítulos, entrada de SKYNET |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas |
| `--ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` | Salidas |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Movimiento general |

Regla: ninguna animación supera `--motion-slow` (320ms), salvo el typewriter, que es progresivo por naturaleza.

### 5.2 Efectos

| Efecto | Implementación | Regla |
|---|---|---|
| Scanlines CRT | Pseudoelemento con gradiente repetido | Opacidad ≤ 0.06; `pointer-events: none`; nunca sobre controles |
| Flicker | Animación CSS de opacidad | Amplitud mínima; desactivada con `prefers-reduced-motion` |
| Typewriter | JS en `OutputLog` | Desactivado con `prefers-reduced-motion`; texto completo en DOM desde el inicio |
| Glitch SKYNET | CSS (clip-path) | En nodos `scene` con `effect: 'skynet'`, clips con presencia de SKYNET y alertas derivadas de puzzles |
| Framer Motion | Transiciones de capítulo y entrada de intervención | Presupuesto por tipo (§5.3) |

### 5.3 Presupuesto de animación por transición

| Transición | Presupuesto | Herramienta |
|---|---|---|
| Cambio de nodo de diálogo | Sin animación de layout; solo typewriter | CSS/JS |
| Aparición de elecciones | `--motion-base`, fade + slide 8px | CSS |
| Transición de capítulo | `--motion-slow`, fade | Framer Motion (1 uso) |
| Entrada SKYNET | `--motion-slow`, glitch + overlay | Framer Motion (1 uso) |
| Feedback de puzzle | `--motion-fast`, color/icono | CSS |

**Límite duro:** ningún efecto puede reducir el contraste efectivo del texto por debajo de AA, bloquear la interacción por teclado, capturar eventos de puntero ni ocultar controles. Los efectos CRT nunca comprometen legibilidad, accesibilidad o interacción.

## 6. Component patterns

- **Botones/elecciones:** borde 1px Terminal Green, fondo transparente; hover invierte (fondo verde, texto obsidiana). Focus visible: outline 2px Phosphor.
- **Terminal (D-017):** sin input de comandos libres. Opciones y acciones contextuales con estética de terminal:
  - Prefijo `>` para opciones principales; corchetes `[ ]` para acciones secundarias (`[RETRY]`, `[SKIP ▸]`, `[CONTINUE ▸]`).
  - Máximo 5 opciones visibles; si hay más, se agrupan por categoría o se paginan con `[MORE ▸]`.
  - Elementos focusable; hover/focus invierte colores (fondo verde, texto obsidiana).
  - Estado deshabilitado: texto Steel + icono de bloqueo + `aria-disabled="true"`, sin hover invertido.
  - Sin input de texto libre.
- **Paneles:** borde 1px Steel al 40%, fondo Obsidiana +2% luminosidad.
- **Indicadores de estado:** punto + etiqueta mono uppercase 11px con tracking 0.08em; color de estado o Phosphor al 70% (nunca Steel a ese tamaño, §2.5).
- **Estados:** cada componente interactivo define default / hover / focus / disabled / loading.

## 7. Responsive

- Breakpoint principal: `880px`.
- Desktop: grid de tres zonas (entorno/portafolio · terminal · panel de personaje).
- Móvil: columna única, terminal prioritaria; panel de personaje compacto sobre la terminal; indicadores de estado en fila superior comprimida.
- Objetivos táctiles ≥ 44px en móvil.
- Puzzles: tableros a ancho completo, nodos ≥44px, sin scroll horizontal, orientación vertical soportada.
- Cinemáticas: formato estándar 16:9 con letterbox; los assets conservan su proporción original (`object-fit: contain`), nunca se recortan.

## 8. Accessibility

- Navegación 100% por teclado; orden de foco lógico (terminal → elecciones → secciones).
- `aria-live="polite"` en el output de terminal y en el diálogo, anunciando **la línea completa al terminar** el typewriter, nunca carácter a carácter.
- Elecciones como elementos focusable con `role` de grupo de opciones; Enter/Espacio activan.
- `PuzzleHost` gestiona foco atrapado (focus trap) mientras el puzzle está activo y devuelve el foco al control de origen al resolver, abandonar o salir.
- `prefers-reduced-motion` desactiva flicker, pulso de estados activos, typewriter (texto instantáneo), transiciones y reproducción de vídeo (poster + fallback).
- Contraste AA verificado automáticamente (Fase 7).

## 9. Puzzles / Interacciones (D-016)

- Los puzzles se presentan dentro del marco terminal: fondo obsidiana, bordes Steel, etiquetas mono uppercase.
- **Cues nunca solo por color:** cada estado combina color + forma (icono) + etiqueta textual o patrón.
- Estados de nodo de puzzle: `idle` (borde Steel), `active` (borde Terminal Green, pulso sutil), `connected` (relleno verde tenue + icono de check), `blocked` (borde Warning Red + icono de bloqueo + patrón rayado), `error` (flash Rust breve + etiqueta textual `ERROR`).
- Paridad de input: ratón (click/drag), teclado (Tab/arrows/Enter/Espacio), táctil (tap-to-select + tap-to-place). Ninguna mecánica exclusiva de drag.
- Sin temporizadores visibles obligatorios (30–60s es objetivo de diseño, no límite). Pista: panel contextual colapsable, accesible por teclado, a demanda; sugerencia automática tras 3 errores sin retirar el control al visitante.
- Mensajes de éxito/fallo/abandono con líneas de terminal (`SYSTEM`), nunca modales del navegador.
- Instrucciones claras en pantalla al iniciar cada puzzle; reintento explícito ("[RETRY]") y salida con consecuencias ("[CONTINUE] ▸") siempre visibles.
- Adaptación móvil: tableros a ancho completo, nodos ≥44px, tap-to-select + tap-to-place, sin scroll horizontal.
- Foco atrapado en `PuzzleHost` mientras el puzzle está activo; retorno al control de origen al salir (ver §8).

## 10. Cinemáticas (D-014, D-018)

- El vídeo se reproduce encuadrado dentro del marco CRT: letterbox, scanlines y vignette por encima del vídeo (capas §4), con `pointer-events: none` en los overlays.
- Formato estándar 16:9; los assets conservan su proporción original (`object-fit: contain`), sin recorte.
- `poster` estático obligatorio (fallback visual + carga diferida, `preload="none"`).
- Caption/subtítulo superpuesto con la tipografía mono de terminal, opcional por nodo; sobre vídeo claro, scrim oscuro para garantizar AA.
- Estado de carga con texto estilo terminal (`BUFFERING FEED…`), nunca spinner genérico.
- Silenciado por defecto; control de salto por teclado visible tras ~1.5s (`[SALTAR ▸]` / `[SKIP ▸]` según idioma); el motor nunca avanza automáticamente.
- Con `prefers-reduced-motion`: se muestra `poster` + `fallbackLines`, sin reproducción.
- Producción de assets pendiente de D-015: el diseño debe funcionar por completo con fallbacks textuales.

### 10.1 Tratamiento cromático (D-018)

- Las escenas cinematográficas conservan sus colores originales con una corrección de color controlada (contraste, saturación y balance coherentes entre clips). Sin duotono global.
- La identidad de la Resistencia se expresa mediante **elementos de interfaz verdes**; la de SKYNET mediante **elementos de interfaz rojos**.
- El duotono verde/rojo queda reservado a imágenes de vigilancia, archivos recuperados y material de interfaz, cuando exista justificación narrativa.
- No se aplican filtros globales que alteren innecesariamente la apariencia de Reno.

## 11. Estados generales

| Estado | Tratamiento |
|---|---|
| Loading | Línea de terminal (`SYSTEM > CARGANDO…`) + bloque de 3 líneas con animación de escritura; sin spinners |
| Empty | Mensaje mono con prefijo `SYSTEM >` y acción contextual sugerida (`[CONTINUE ▸]` / `[BACK ▸]`) |
| Error | Borde Warning Red 1px, etiqueta `ERROR`, mensaje breve + acción de recuperación (reintentar / continuar) |
| Offline / asset missing | Fallback textual (diálogo) y aviso `SYSTEM > SEÑAL PERDIDA`; la historia nunca se bloquea |

Todos los estados son operables por teclado y legibles por lector de pantalla (`role="status"` en mensajes no interactivos).
