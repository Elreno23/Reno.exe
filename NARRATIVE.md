# NARRATIVE.md — RENO.EXE

## 1. Status

**Estado:** estructura narrativa APROBADA (D-009, en cuanto a estructura); identidad de Reno APROBADA (D-010); tratamiento de SKYNET APROBADO (D-010b); condiciones de finales y orden de resolución APROBADOS (D-021, 2026-12-23); reglas de validación de consistencia APROBADAS (D-022, 2026-12-23). Los diálogos, escenas y decisiones siguen siendo revisables y requieren validación durante la redacción del guion (Fase 3).

## 2. Premise

Año 2047. SKYNET domina las redes del planeta. La resistencia humana sobrevive en nodos aislados. Reno es el último desarrollador de la resistencia: mantiene con vida los sistemas que SKYNET no ha logrado corromper.

El visitante es un desarrollador superviviente, atrapado en un distrito colapsado tras el derribo de su convoy, conectado a la red por una terminal a punto de morir. Reno recibe la señal y va a buscarlo **físicamente**: combate, rescata y decide junto al visitante. SKYNET interviene con fuerza creciente.

La narrativa alterna escenas cinematográficas (nodos `cinematic`) con interacción en la terminal: diálogo, decisiones y puzzles con justificación narrativa (D-016). La historia es corta y densa: 5 capítulos, jugable en 10–15 minutos. El visitante no es un soldado: es un desarrollador, y su valor para la resistencia es técnico. Este paralelismo sostiene el puente narrativo → portafolio.

Los detalles concretos (diálogos, escenas, decisiones, condiciones) siguen siendo revisables.

## 3. Characters

### Reno (v2 — APPROVED, D-010)

- **Naturaleza:** literalmente un reno antropomórfico. No es un humano ni un cyborg con cuernos: sus rasgos de cérvido (hocico, orejas, astas) son inequívocos y esenciales para su identidad.
- **Rol:** último desarrollador de la Resistencia. Competente y consciente de serlo: la despreocupación es la postura de quien domina la situación, no negligencia ni falta de inteligencia.
- **Referencias de actitud:** Terminator (presencia intimidante, calma, seguridad despreocupada) + Duke Nukem (macarra, fanfarrón, gamberra, provocador) + Johnny Silverhand (rebelde, carismático, desafiante, antisistema).
- **Tono:** chulo, descarado, despreocupado. Humor sarcástico, gamberro, ocasionalmente negro. Provoca por igual al visitante y a SKYNET (se mofa de SKYNET en los nodos de intervención, reforzando las escenas `effect: 'skynet'`).
- **Lenguaje:** informal y directo: frases cortas, puyas, apodos al visitante. La jerga técnica es real y precisa, pero envuelta en actitud.
- **Arco (sin cambios):** de verificar si el visitante es humano o una trampa de SKYNET → a confiar (o no). Verifica burlándose, no con cautela formal. Puede terminar desconfiando (finales `MARTYR`/`GHOST`).
- **Reglas de escritura:**
  1. Prohibida la solemnidad y la épica declarativa: si hay emotividad, una sola línea, tapada inmediatamente con una pulla.
  2. Provoca, no humilla: nunca cruel con el visitante.
  3. Jerga técnica real, no tecno-babbling.
  4. Bajo presión (ch3 EMBOSCADA) su actitud se vuelve más filosa y desafiante — nunca dramática.
- **Identidad visual (para Fase 4):**
  1. Anatomía y rostro de reno reconocibles: hocico, orejas y rasgos animales.
  2. Astas grandes y visibles, con marcas de desgaste y alguna punta rota.
  3. Estética cyberpunk/postapocalíptica de héroe de acción años 80.
  4. Chaqueta de cuero negra con parches/insignias de la Resistencia, cuello alto.
  5. Modificaciones tecnológicas: implante ocular (mira HUD sobre un ojo), puño/brazo con placa metálica, cicatrices cruzando hocico y ceja.
  6. Accesorios: gafas de sol subidas sobre el hocico, ojal metálico en una oreja.
  7. Postura despreocupada (apoyado en la consola); sonrisa lateral con colmillos en momentos de provocación.
  8. Paleta dentro del design system existente (cuero = Steel/obsidiana; implante ocular = **Rust Orange**; Warning Red nunca en Reno). Retrato en `CharacterPanel`, sin cambios de layout. Artwork definitivo: gate propio (D-012).

### SKYNET (D-010b — APPROVED)

- **Naturaleza:** sistema distribuido. No es un personaje que dialogue; es una amenaza que actúa.
- **Manifestación física:** máquinas industriales de silueta angular y ópticas rojas (T-1, HK-aéreo, drones infiltradores). Sin rasgos humanoides, sin calidez. Artwork sujeto a D-012.
- **Presencia ambiental:** corrupción visual de interfaces (glitch, paleta roja, rejilla de escaneo) mediante `data-theme="skynet"` y nodos `scene` con `effect: 'skynet'`.
- **Voz:** mensajes breves, impersonales y protocolarios (1–2 líneas por intervención); mayúsculas fragmentadas; sin conversaciones, negociaciones, provocaciones ni monólogos. No explica sus planes.
- **Asimetría deliberada:** SKYNET ignora por completo las provocaciones de Reno; esa indiferencia refuerza a ambos personajes.
- **Función narrativa:** presión creciente. Su amenaza se demuestra mediante acciones y consecuencias, no mediante discursos. Los errores de puzzle pueden incrementar su atención (`alert_raised`), sin condicionar directamente los finales.
- **Límites duros:** nunca monopoliza la pantalla ni inutiliza permanentemente los controles del visitante; sin monólogo final; los finales muestran su victoria/derrota mediante consecuencias y aftermath.
- **Semántica de color:** Warning Red queda reservado a SKYNET, amenazas y errores (ver `DESIGN_SYSTEM.md` §2).

### El visitante (usuario)

- Protagonista implícito. Sus decisiones son las elecciones. No tiene diálogo directo; sus acciones hablan (opciones de elección con redacción en 2ª persona).

## 4. Chapter structure (5 capítulos — D-009, estructura APROBADA)

Los diálogos, escenas, decisiones y condiciones de los finales siguen siendo revisables.

| Cap. | Nombre | Interacción | Acontecimientos cinematográficos | Decisión significativa |
|---|---|---|---|---|
| ch1 | `LA SEÑAL` | Puzzle: **conectar circuitos** | [V1] Reno atraviesa las ruinas nocturnas bajo ataque de SKYNET y localiza la señal del visitante | Restablecer la comunicación (puzzle) + cómo presentarse: honesto / cauteloso |
| ch2 | `EXTRACCIÓN` | Puzzle: **redirigir una red** | [V2] Persecución con el visitante al hombro; HK-aéreo rastreando la zona | Elegir ruta: segura y lenta (alcantarillas) o rápida y peligrosa (calles) |
| ch3 | `EMBOSCADA` | Sin puzzle — acción cinematográfica + decisión narrativa | [V3] SKYNET tiende una emboscada: escopeta de Reno a quemarropa, explosión, Reno herido cubriendo la retirada | Actuar con heridas: pelear / desviar / arriesgarlo todo por el disco de datos de la resistencia |
| ch4 | `EL PUENTE` | Puzzle: **reconstruir patrones** | [V4] Estructura colapsando; Reno carga al visitante; SKYNET cierra el cerco | Descifrar el mecanismo (puzzle) + última decisión condicionada por flags de ch2–ch3 |
| ch5 | `RESOLUCIÓN` | Sin puzzle | [V5] Epílogo transicional según flags acumulados | — (transición a `ending`) |

Ritmo objetivo: cada capítulo abre con 1 escena cinematográfica y alterna 2–4 nodos de diálogo/elección/puzzle; jugable en 10–15 minutos.

## 5. Flags de consecuencia (registro, revisable)

| Flag | Tipo | Se establece | Condiciona |
|---|---|---|---|
| `identity_honest` | boolean | ch1 elección de presentación | Confianza de Reno (ch2–ch4) |
| `trust_level` | number 0–2 | ch2–ch3 | Opciones de la última decisión (ch4), final `ALLY` |
| `risk_taken` | boolean | ch2 ruta rápida | Consecuencias inmediatas en ch3 |
| `data_recovered` | boolean | ch3 | Final posible `EXTRACTED` |
| `reno_down` | boolean | ch3 si se arriesga todo | Epílogo, final `EXTRACTED` |
| `mutual_survival` | boolean | ch4 | Final `ALLY` |
| `reno_sacrificed` | boolean | ch4 | Final `MARTYR` |
| `extraction_failed` | boolean | ch4 | Final `GHOST` |
| `skynet_aware` | boolean | ch3–ch4 | Epílogo de SKYNET, final `GHOST` |

**Flags de consecuencia inmediata de puzzles (D-016):** `alert_raised`, `damage_taken`, `time_lost`. Regla dura: **no aparecen en ninguna condición de final** (los finales dependen de las decisiones narrativas y del estado acumulado; verificado por test de grafo).

Regla general: los flags se definen aquí primero y solo se crean en datos si están en esta tabla (evita flags huérfanos; el test de grafo verificará que cada flag establecido condiciona algo y cada condición usada se establece en algún nodo).

## 6. Endings (4 — condiciones revisables)

| Ending | ID | Condición (se cumplen todas) | Tono | Medio |
|---|---|---|---|---|
| `ALLY` | `end-ally` | `mutual_survival` = `true` + `trust_level` ≥ 2 (rango 0–2 → `equals: 2`) | El visitante se convierte en el segundo desarrollador de la resistencia. Apertura al portafolio | Vídeo corto [V6a] |
| `MARTYR` | `end-martyr` | `reno_sacrificed` = `true` | Reno cubre la retirada del visitante. Sacrificio. El portafolio queda como testamento | Vídeo corto [V6c] |
| `EXTRACTED` | `end-extracted` | `data_recovered` = `true` + `reno_down` = `true` | Los datos sobreviven; Reno desaparece en la evacuación. Melancólico, con legado | Vídeo corto [V6b] |
| `GHOST` | `end-ghost` | `extraction_failed` = `true` + `skynet_aware` = `true` | SKYNET gana el nodo, pero no rastrea al visitante. Final ambiguo/sombra | Ilustración [V6d] |

**Resolución de finales (D-021, aprobada 2026-12-23):**
- Se evalúan una sola vez, al salir del último nodo de `ch5` hacia el destino reservado `ending:resolve`, con todos los flags acumulados (incluidos `onEnter`/elección de la transición).
- Prioridad fija (primera coincidencia): `ALLY` (`end-ally`) > `MARTYR` (`end-martyr`) > `EXTRACTED` (`end-extracted`) > `GHOST` (`end-ghost`). El orden se define por el orden del array en `src/data/narrative/endings.ts`.
- `MARTYR` depende solo de `reno_sacrificed`.
- Si ninguna condición coincide: error de datos (fail-fast); el test de cobertura de caminos (3.8) debe garantizar que todo camino a resolución tiene final.
- Los flags de puzzle (`alert_raised`, `damage_taken`, `time_lost`) no intervienen en ninguna condición.

Todos los finales desbloquean la sección portafolio completa (FR-15: accesible de todos modos). Los textos de los nodos `ending` en datos son provisionales hasta la validación del guion (§9.2).

## 7. Sample (tono y ritmo de referencia; nodos provisionales, revisables)

```
[ch1.1 — cinematic: V1]
[Vídeo: Reno atraviesa las ruinas nocturnas bajo ataque y localiza la señal]
RENO    > Ahí estás. Encaramado a un convoy reventado, como un trofeo de SKYNET.

[ch1.2 — puzzle: circuit]
RENO    > Escúchame: este relay está muerto y tú te estás muriendo con él.
RENO    > Conecta los circuitos y hablamos. Yo me encargo de que la chatarra militar no te interrumpa.

[ch1.3 — dialogue: reno]
RENO    > Vaya. Respondes rápido. Eso me gusta. Y me da igual de mala espina.

[ch1.4 — choice]
> "Soy desarrollador. Buscaba esta señal."          → sets identity_honest=true
> "¿Importa? Solo quería ver si alguien respondía."  → neutral
> [SILENCIO]                                        → opción arriesgada (baja trust_level)
```

## 8. Data authoring rules

1. Un archivo por capítulo en `src/data/narrative/chapters/` (`ch1.ts` … `ch5.ts`), exportando `NarrativeNode[]`.
2. Los IDs de nodo siguen el patrón `ch<N>.<seq>`; los finales canónicos son `end-ally`, `end-martyr`, `end-extracted`, `end-ghost` (regla general `end-<name>`).
3. Todo `next` referencia un nodo existente y toda `conditions` referencia flags del catálogo §5 (verificado por test de grafo).
4. Cada flag aparece en la tabla §5 con su tipo y rango válidos; cualquier flag nuevo exige actualizar este documento primero y `src/data/narrative/flags.ts` (catálogo fuente de verdad en código, D-022).
5. Las líneas de diálogo: máx. ~90 caracteres por línea (ancho de terminal), sin markdown dentro de líneas (el texto es plano).
6. El contenido narrativo se redacta en español e inglés (D-006, bilingüe): cada `line`, `label`, `prompt` y `epilogue` es un `LocalizedText { es, en }`. La voz del personaje es la misma en ambos idiomas (aplicar las reglas §3 en las dos versiones).
7. Los puzzles viven en `src/data/puzzles/` (instancia por mecánica) y en nodos `puzzle` de los capítulos. Los errores (`onMistake`) generan consecuencias inmediatas y nunca bloquean; el abandono usa `onSkip`. Sin temporizadores obligatorios (D-016).
8. Los nodos `cinematic` referencian assets de `public/cinematics/` con `poster`, `fallbackLines` obligatorias y descripción accesible (`alt`) (D-014). La producción de assets requiere D-015.
9. Los flags de puzzle (`alert_raised`, `damage_taken`, `time_lost`) no condicionan finales (verificado por test de grafo).
10. Los finales viven en `src/data/narrative/endings.ts` como `EndingNode[]` con `conditions` no vacías; el orden del array define la prioridad de resolución (D-021). El último nodo de `ch5` usa `next: 'ending:resolve'` (`ENDING_DISPATCH_TARGET` del motor) para delegar en el resolver; ningún otro nodo usa ese destino. La resolución solo se aplica a ese destino reservado: un `next` directo a un `end-*` entra en ese final sin evaluar condiciones.
11. Si el resolver no encuentra final (fail-fast), el reducer lanza `No ending conditions matched the current flags`; los tests de grafo (3.8) deben verificar que todo camino a la resolución tiene al menos un final alcanzable.
12. Cada nodo `choice` incluye al menos una opción sin `conditions` (o con `conditions: []`); las opciones condicionadas nunca son la única salida (D-022).
13. Validación de datos (`src/data/narrative/validation.ts`, 3.8/3.10): IDs `ch<N>.<seq>` / `end-<slug>` únicos, coherencia `chapter` (`ch<N>`), textos ES/EN no vacíos en todos los campos visibles, condiciones bien formadas, flags conocidos con valores válidos, `puzzleId` no vacío y presente en el registro `src/data/puzzles/`, finales con `conditions` no vacías, flags de consecuencia de puzzle fuera de condiciones de final y cuatro finales canónicos presentes. El cierre de flags narrativos es bidireccional: todo flag narrativo establecido aparece en alguna condición y todo flag condicionado se establece en algún nodo; los flags de consecuencia de puzzle quedan exentos de la primera regla. `checkFlagClosure` puede desactivarse solo mientras el guion esté incompleto.
14. Validación de grafo (`src/engine/graph-validation.ts`, 3.8): sin entradas ausentes, destinos colgantes, nodos inalcanzables o sin camino a un final, ciclos, opciones vacías, elecciones sin opción incondicional, finales sin condiciones ni flags prohibidos. El destino reservado `ending:resolve` debe aparecer exactamente una vez desde un nodo `dialogue`/`scene`/`cinematic` de `ch5` (D-021/D-022).
15. Deuda conocida hasta completar `ch2`–`ch5`: `ch1` contiene `end-preview` (final provisional) y el puzzle `circuit-1` provisional en `ch1.2`; `route-1`/`pattern-1` quedan registrados sin nodos hasta CH2/CH4. La validación estricta de `NARRATIVE_GRAPH` queda pendiente y los tests de consistencia solo aceptan esa deuda documentada y desactivan el cierre de flags mientras el guion esté incompleto.

## 9. Open narrative decisions (requieren aprobación humana)

1. ~~Aprobación de la identidad de Reno~~ — **APPROVED** (D-010, 2026-12-21).
2. Aprobación del tono y personalidad de Reno v2 aplicada a todo el guion cuando se redacten los capítulos (Fase 3, validación de consistencia).
3. ~~Tratamiento de SKYNET~~ — **APPROVED** (D-010b): sistema distribuido, máquinas angulares con ópticas rojas, mensajes protocolarios breves, amenaza por consecuencias.
4. ~~Estructura de capítulos e interacciones~~ — **APPROVED** (D-009, en cuanto a estructura). Diálogos, escenas, decisiones y condiciones de finales siguen revisables (§4–§6).
5. ~~Idioma de la experiencia~~ — **APPROVED con modificación** (D-006: bilingüe ES/EN).
6. Artwork definitivo de ambos personajes (Fase 4, gate propio D-012).
7. Pipeline de assets cinematográficos (D-015, PROPOSED): validar un primer vídeo de Reno antes de cerrar presupuesto de clips.
