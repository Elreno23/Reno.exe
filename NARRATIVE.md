# NARRATIVE.md — RENO.EXE

## 1. Status

**DRAFT — PROPOSED.** La estructura narrativa, la personalidad de Reno y el rol de SKYNET son decisiones de nivel 3 (AGENTS.md §5): este documento requiere aprobación humana explícita antes de implementar contenido (tarea 0.6/0.8 y Fase 3).

## 2. Premise

Año 2047. SKYNET domina las redes del planeta. La resistencia humana sobrevive en nodos aislados. Reno es el último desarrollador de la resistencia: mantiene con vida los sistemas que SKYNET no ha logrado corromper. Un visitante externo (el usuario) consigue conectar una terminal al nodo de Reno. SKYNET detecta la conexión e interviene.

La historia es corta y densa: ~5 capítulos, 15–25 nodos por capítulo máximo, jugable en 8–15 minutos. El visitante no es un soldado: es un desarrollador, y su valor para la resistencia es técnico. Este paralelismo sostiene el puente narrativo → portafolio.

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
  4. Bajo presión (ch3 BRECHA) su actitud se vuelve más filosa y desafiante — nunca dramática.
- **Identidad visual (para Fase 4):**
  1. Anatomía y rostro de reno reconocibles: hocico, orejas y rasgos animales.
  2. Astas grandes y visibles, con marcas de desgaste y alguna punta rota.
  3. Estética cyberpunk/postapocalíptica de héroe de acción años 80.
  4. Chaqueta de cuero negra con parches/insignias de la Resistencia, cuello alto.
  5. Modificaciones tecnológicas: implante ocular (mira HUD sobre un ojo), puño/brazo con placa metálica, cicatrices cruzando hocico y ceja.
  6. Accesorios: gafas de sol subidas sobre el hocico, ojal metálico en una oreja.
  7. Postura despreocupada (apoyado en la consola); sonrisa lateral con colmillos en momentos de provocación.
  8. Paleta dentro del design system existente (cuero = Steel/obsidiana; implante = Rust/Warning Red). Retrato en `CharacterPanel`, sin cambios de layout. Artwork definitivo: gate propio (D-012).

### SKYNET

- **Rol:** antagonista. No es un personaje que dialogue: es una **presencia** que interviene. Sus apariciones son nodos `scene` con `effect: 'skynet'`: la interfaz se corrompe, la paleta pasa a rojo, el input se bloquea.
- **Voz:** mensajes de sistema fríos, impersonales, en mayúsculas fragmentadas. Sin sarcasmo humano: SKYNET no intenta convencer, intenta **clasificar, infiltrar y neutralizar**.
- **Función narrativa:** presión. Cada intervención fuerza al visitante a decidir bajo riesgo (proteger los datos de la resistencia vs. proteger la conexión propia).

### El visitante (usuario)

- Protagonista implícito. Sus decisiones son las elecciones. No tiene diálogo directo; sus acciones hablan (opciones de elección con redacción en 2ª persona).

## 4. Chapter structure (5 capítulos)

| Cap. | Nombre | Contenido | Decisión clave |
|---|---|---|---|
| ch1 | `CONEXIÓN` | Boot de terminal, primer contacto, Reno detecta la intrusión y verifica al visitante | Cómo presentarse: honesto / cauteloso |
| ch2 | `VERIFICACIÓN` | Reno plantea una prueba técnica (mini-quiz narrativo, sin lógica real de juego). SKYNET sondea la conexión | Definir la identidad técnica propia (afecta flags) |
| ch3 | `BRECHA` | SKYNET localiza el nodo. Intervención fuerte. Reno debe elegir qué salvar: los archivos de la resistencia o el canal con el visitante | Elegir lado: salvar archivos / salvar canal / intentar ambos (riesgo) |
| ch4 | `LA ÚLTIMA DECISIÓN` | El nodo queda comprometido. Consecuencias de ch3 condicionan las opciones. Decisión estructural: quemar el nodo y huir / extraer el núcleo de datos / ofrecer al visitante el control | Elección con gating por flags de ch2–ch3 |
| ch5 | `RESOLUCIÓN` | Corto epílogo transicional hacia el final según flags acumulados | Sin elección: transición a `ending` |

Longitud objetivo total: 15–25 nodos/capítulo en ch1–ch4, ch5 con 3–6 nodos.

## 5. Flags de consecuencia (registro inicial)

| Flag | Tipo | Se establece | Condiciona |
|---|---|---|---|
| `identity_honest` | boolean | ch1 elección de presentación | Confianza de Reno en ch2/ch4 |
| `trust_level` | number 0–2 | ch2 (prueba técnica + honestidad) | Opciones de ch4 |
| `saved_files` | boolean | ch3 | Final posible `EXTRACTED` |
| `saved_channel` | boolean | ch3 | Final posible `ALLY` |
| `node_compromised` | boolean | ch3 `onEnter` (fijo) | Duplicación de opciones en ch4 |
| `visitor_in_control` | boolean | ch4 | Finales `MARTYR` / `GHOST` |
| `skynet_aware` | boolean | ch3 si se intenta "ambos" | Epílogo de SKYNET en finales |

Regla: los flags se definen aquí primero y solo se crean en datos si están en esta tabla (evita flags huérfanos; el test de grafo verificará que cada flag establecido condiciona algo y cada condición usada se establece en algún nodo).

## 6. Endings (4, PROPOSED)

| Ending | Condición principal | Tono |
|---|---|---|
| `ALLY` | `saved_channel` + `trust_level ≥ 2` | El visitante se convierte en el segundo desarrollador de la resistencia. Apertura directa al portafolio |
| `EXTRACTED` | `saved_files` + `node_compromised` | Los datos sobreviven; Reno desaparece en la evacuación. Melancólico, con legado |
| `MARTYR` | `visitor_in_control` + `trust_level < 2` | Reno cubre la retirada del visitante. Sacrificio. El portafolio queda como testamento |
| `GHOST` | `skynet_aware` + fallo general | SKYNET gana el nodo, pero no rastrea al visitante. Final ambiguo/sombra |

Todos los finales desbloquean la sección portafolio completa (FR-15: accesible de todos modos).

## 7. Sample dialogue (tono de referencia, según Reno v2)

```
[ch1.1 — scene: calm]
SYSTEM  > CONEXIÓN ENTRANTE DETECTADA :: NODO 7-R
SYSTEM  > CIFRADO: DESCONOCIDO — ORIGEN: EXTERIOR

[ch1.2 — dialogue: reno]
RENO    > Vaya. Otro alguien tocando la única puerta del planeta que no quiere visitas.
RENO    > Relájate. Si fueras SKYNET ya me habrías pedido la contraseña. Con más modales.
RENO    > Antes de abrir nada, una cosita: ¿quién eres y por qué estás llamando a mi puerta?

[ch1.3 — choice]
> "Soy desarrollador. Buscaba esta señal."          → sets identity_honest=true
> "¿Importa? Solo quería ver si alguien respondía."  → neutral
> [SILENCIO]                                        → sets trust_level=-0 (opción arriesgada)
```

## 8. Data authoring rules

1. Un archivo por capítulo en `src/data/narrative/chapters/` (`ch1.ts` … `ch5.ts`), exportando `NarrativeNode[]`.
2. Los IDs de nodo siguen el patrón `ch<N>.<seq>`; los finales, `end-<name>`.
3. Todo `next`/`conditions` referencian nodos que existen (verificado por test de grafo).
4. Cada flag aparece en la tabla §5; cualquier flag nuevo exige actualizar este documento primero.
5. Las líneas de diálogo: máx. ~90 caracteres por línea (ancho de terminal), sin markdown dentro de líneas (el texto es plano).
6. El contenido narrativo se redacta en español e inglés (D-006, bilingüe): cada `line`, `label`, `prompt` y `epilogue` es un `LocalizedText { es, en }`. La voz del personaje es la misma en ambos idiomas (aplicar las reglas §3 en las dos versiones).

## 9. Open narrative decisions (requieren aprobación humana)

1. ~~Aprobación de la identidad de Reno~~ — **APPROVED** (D-010, 2026-12-21).
2. Aprobación del tono y personalidad de Reno v2 aplicada a todo el guion cuando se redacten los capítulos (Fase 3, validación de consistencia).
3. Aprobación del tratamiento de SKYNET (D-010b) — nivel 3.
4. Aprobación de premisa, capítulos y tabla de finales (§4, §6) — D-009, PROPOSED.
5. ~~Idioma de la experiencia~~ — **APPROVED con modificación** (D-006: bilingüe ES/EN).
6. Artwork definitivo de ambos personajes (Fase 4, gate propio D-012).
