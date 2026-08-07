# SPEC 02 — Landing Home

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-08-06
> **Objetivo:** Portar la landing de `references/templates/home-about/home.jsx` a `/` como Server Component y mudar la biblioteca a `/biblioteca`, sin portar la pantalla Acerca de.

---

## Por qué existe esta spec

`references/templates/home-about/` trae dos pantallas del template original que nunca se portaron:
la landing (`home.jsx`, 338 líneas) y el Acerca de + Contacto (`about.jsx`). Hoy `/` es la
biblioteca: se entra directo a la grilla de juegos, sin ninguna página que explique qué es Arcade
Vault ni que empuje a crear cuenta. El nav del template tiene `Inicio` y `Biblioteca` como links
separados; el port actual solo tiene `Biblioteca`.

Esta spec porta **solo la Home**. El Acerca de queda fuera por decisión explícita, y con él su CSS
y el link del nav. También queda fuera el bloque `GAMEPAD` de `home-about/styles.css`
(líneas 1151–1620, ~470 líneas de `.gp*` / `.dp*` / `.ab*`): es CSS muerto, ningún JSX ni el HTML
standalone de esa carpeta lo referencia.

El resultado esperado: `/` es un landing que se lee de arriba abajo (hero → propuesta → juegos →
métricas → actividad → precios → CTA final), la biblioteca se muda a `/biblioteca`, y todo lo que
la Home muestra sale del catálogo real en vez de datos inventados.

---

## Punto de partida real

Ya existe y **se reusa**:

- `lib/games.ts` — catálogo de 8 juegos, `PLAYERS`, `getGame()` y `seededScores()` con su LCG.
- `app/globals.css` — port de `references/templates/styles.css` (950 líneas). El archivo de
  `home-about/` es un superconjunto: las líneas 1–929 son idénticas a lo ya portado.
- `components/game-card.tsx`, `components/session-provider.tsx`, `components/site-footer.tsx`.

Existe pero **se mueve**:

- `app/page.tsx` — la biblioteca (buscador, chips, grilla, estado vacío). Pasa a
  `components/game-library.tsx` y su ruta pasa a `/biblioteca`.

No existe: la landing, `components/reveal.tsx`, `components/mini-card.tsx` y el link `Inicio` del
nav.

---

## Alcance

**Dentro:**

- `app/page.tsx` reemplazado por la landing, como **Server Component**.
- `components/reveal.tsx` — isla client con el `IntersectionObserver` de `.reveal`.
- `components/mini-card.tsx` — tarjeta chica del rail de juegos, `<Link>` a `/juego/[id]`.
- `app/biblioteca/page.tsx` + `components/game-library.tsx` — la biblioteca actual movida, con
  `metadata` propia.
- `lib/games.ts` — dos generadores deterministas nuevos: `recentActivity()` y `topPlayers()`.
- `components/nav.tsx` — link `Inicio` nuevo y lógica de activo repartida entre `/` y
  `/biblioteca`.
- `app/globals.css` — port de las secciones `HOME PAGE`, `ACTIVITY` y `PRICING` de
  `references/templates/home-about/styles.css`, más los keyframes que faltan y las reglas de
  `prefers-reduced-motion` para las animaciones nuevas.
- Repuntar a `/biblioteca` los cinco destinos que hoy apuntan a `/`.
- Actualizar `CLAUDE.md` con la ruta nueva y la estructura real.

**Fuera de alcance (para specs futuras):**

- La pantalla Acerca de / Contacto (`about.jsx`), su CSS (líneas 1071–1150) y el link del nav.
- El CSS del gamepad y sus variantes de tema (líneas 1151–1620). No lo usa nada.
- La lógica de los 8 juegos. Sigue sin poder jugarse ninguno.
- Backend, autenticación real y leaderboards reales. El ticker de "ACTIVIDAD EN VIVO" es
  determinista, no vive.
- Redirect de compatibilidad de `/` viejo a `/biblioteca`. No hay links externos que preservar.
- Tests automatizados y migración del CSS a utilidades Tailwind.

---

## Modelo de datos

No hay estructuras nuevas persistidas. Se agregan dos funciones a `lib/games.ts`, con el mismo
LCG determinista que ya usa `seededScores()` (`s = (s * 9301 + 49297) % 233280`):

```ts
export type ActivityRow = {
  player: string;      // de PLAYERS
  game: string;        // Game["title"]
  score: number;
  ago: string;         // "hace 2 min" — string fijo, nunca Date.now()
  accent: GameAccent;  // Game["color"], para la clase neon-*
};

export type TopPlayerRow = {
  rank: number;        // 1..count
  name: string;
  score: number;       // descendente
};

export function recentActivity(count?: number): ActivityRow[];  // default 7
export function topPlayers(count?: number): TopPlayerRow[];     // default 5
```

Convenciones:

- Seeds fijos y distintos de los que ya existen (detalle `id.length * 17 + 3`, salón
  `id.length * 23 + 7`): `recentActivity` usa `1301`, `topPlayers` usa `2711`. Así las tablas de
  la Home no coinciden con las de las otras pantallas.
- `ago` se deriva del LCG como minutos crecientes y se formatea `hace N min`. **No** se usa
  `Date.now()` ni `new Date()`: rompería el render en servidor.
- Nombres sin repetir dentro de la misma lista, igual que `seededScores()`.
- Los números se formatean con `toLocaleString("es-AR")`, como el resto de la app.

---

## Plan de implementación

1. **CSS.** Portar a `app/globals.css`, dentro de `@layer components`, las secciones `HOME PAGE`
   (930–1070), `ACTIVITY` (1621–1671) y `PRICING` (1672–1744) de
   `references/templates/home-about/styles.css`, más los cuatro keyframes que faltan: `bounce`,
   `float`, `pulse-led` y `tickin` (`fadeIn`, `slideIn`, `spinpix` y `pulse` ya están). Agregar al
   bloque `prefers-reduced-motion` del final: apagar `float` de `.home-silos .silo`, `bounce` de
   `.hero-scroll .arrow`, `tickin` de `.tick-row` y dejar `.reveal` en
   `opacity: 1; transform: none`.
   *Prueba manual:* `npm run build` compila y las pantallas existentes se ven igual.
2. **`lib/games.ts`.** Agregar `ActivityRow`, `TopPlayerRow`, `recentActivity()` y `topPlayers()`.
   *Prueba manual:* `npm run lint` pasa.
3. **Mudanza de la biblioteca.** Mover el contenido de `app/page.tsx` a
   `components/game-library.tsx` (`"use client"`, sin cambios de lógica) y crear
   `app/biblioteca/page.tsx` como Server Component mínimo que exporta `metadata` y lo monta.
   *Prueba manual:* `/biblioteca` funciona igual que `/` antes (buscador, chips, tilt, estado
   vacío).
4. **`components/reveal.tsx`.** Client Component que renderiza `props.children` dentro de un
   `<section className={"reveal " + className}>` con `ref`; en `useEffect` monta un
   `IntersectionObserver` con `threshold: 0.12` que agrega `in` y hace `unobserve`. Si
   `matchMedia("(prefers-reduced-motion: reduce)")` matchea, agrega `in` de una y no observa nada.
   Devuelve `io.disconnect()` en el cleanup.
   *Prueba manual:* al scrollear la Home (paso 6) las secciones aparecen una vez y no vuelven a
   animarse.
5. **`components/mini-card.tsx`.** Server Component:
   `<Link className="mini-card" href={`/juego/${game.id}`}>` con `.mini-cover` +
   `.cover-bg <cover>`, título y categoría.
   *Prueba manual:* el click lleva al detalle del juego correcto.
6. **`app/page.tsx` — la landing.** Server Component con las siete secciones del template:
   - **Hero:** `FloatingSilhouettes` (los 8 SVG decorativos con `aria-hidden`), eyebrow
     `▸ INSERTA UNA MONEDA_`, título de tres líneas, subtítulo, dos CTA (`▶ EXPLORAR JUEGOS` →
     `/biblioteca`, `✦ CREAR CUENTA` → `/auth`) y el indicador `DESLIZA ▼`.
   - **`// 01` ¿POR QUÉ ARCADE VAULT?:** cuatro `.feature-card` con los iconos pixel
     `GAMEPAD / FREE / TROPHY / ROCKET`. La copia de la primera nombra juegos del catálogo real
     (`Bloque Buster, Caída, Serpentina y muchos más`), no Arkanoid/Tetris/Snake.
   - **`// 02` JUEGOS DISPONIBLES AHORA:** `GAMES.slice(0, 6)` en `.mini-rail` + botón
     `VER TODOS LOS JUEGOS →` a `/biblioteca`.
   - **Stats:** tres bloques; el primero usa `GAMES.length` en vez del `12+` hardcodeado.
   - **`// 03` ACTIVIDAD EN VIVO:** dos `.activity-card` — el ticker con `recentActivity()` y el
     top con `topPlayers()`, más el link `VER SALÓN →` a `/salon`.
   - **`// 04` PRECIOS:** tarjeta `JUGADOR VAULT · $0 / SIEMPRE` con las 6 features, el sello
     `FREE PLAY`, el CTA `EMPEZAR GRATIS →` a `/auth`, y las tres FAQ al costado.
   - **CTA final:** `¿LISTO PARA JUGAR?` + `INSERTAR MONEDA →` a `/biblioteca`.

   Las secciones 01 a 04 y la final van envueltas en `<Reveal>`. Los `<button onClick={navigate}>`
   del template pasan a `<Link className="btn …">`, igual que se decidió en SPEC 01 para la
   tarjeta de la biblioteca.
   *Prueba manual:* `/` muestra la landing completa y cada CTA navega a donde dice.
7. **`components/nav.tsx`.** Agregar `Inicio` como primer link (`href="/"`, activo solo en `/`) y
   cambiar `Biblioteca` a `href="/biblioteca"`, activo en `/biblioteca`, `/juego/*` y `/jugar/*`.
   Mismo cambio en el panel mobile. El logo sigue yendo a `/`.
   *Prueba manual:* en `/juego/caida` el nav marca `Biblioteca`; en `/` marca `Inicio`.
8. **Repuntar los destinos.** `app/juego/[id]/page.tsx` (`VOLVER AL VAULT`),
   `components/game-player.tsx` (`VOLVER AL VAULT` del modal), `components/hall-of-fame.tsx`
   (`VOLVER A LA BIBLIOTECA`) y los dos `router.push("/")` de `components/auth-form.tsx` pasan a
   `/biblioteca`. `app/not-found.tsx` queda apuntando a `/` y su botón pasa a decir
   `VOLVER AL INICIO`.
   *Prueba manual:* ningún botón de "volver" cae en la landing salvo el del 404.
9. **`CLAUDE.md`.** Agregar `/biblioteca` y la landing a la estructura, anotar que `app/page.tsx`
   es Server Component y que `components/reveal.tsx` es la única isla client de la Home.

---

## Criterios de aceptación

**Build y rutas**

- [x] `npm run build` y `npm run lint` terminan sin errores ni warnings.
- [x] `/` responde 200 y muestra la landing; `/biblioteca` responde 200 y muestra la grilla.
- [x] `/juego/caida`, `/jugar/caida`, `/auth`, `/salon` y `/juego/no-existe` siguen comportándose
      igual que antes.
- [x] La consola del navegador no muestra errores ni warnings de hidratación en `/` ni en
      `/biblioteca`.
- [x] `app/page.tsx` no tiene `"use client"` y la única isla client que monta es
      `components/reveal.tsx`. (Redacción corregida al implementar: la original decía "el único
      componente nuevo con la directiva", y `components/game-library.tsx` también la lleva por ser
      la biblioteca movida tal cual.)
- [x] Ningún archivo de `references/templates/` fue modificado.

**Landing (`/`)**

- [x] El hero muestra el eyebrow `▸ INSERTA UNA MONEDA_`, el título en tres líneas
      (`EL ARCADE` / `CLÁSICO ESTÁ` / `DE VUELTA`) y las 8 siluetas flotando.
- [x] `▶ EXPLORAR JUEGOS` navega a `/biblioteca` y `✦ CREAR CUENTA` a `/auth`.
- [x] La sección `// 01` muestra las cuatro tarjetas con sus iconos y colores
      (cyan / yellow / magenta / green), y ninguna nombra Arkanoid, Tetris ni Snake.
- [x] La sección `// 02` muestra 6 mini-tarjetas; clickear la primera lleva a
      `/juego/bloque-buster`.
- [x] `VER TODOS LOS JUEGOS →` navega a `/biblioteca`.
- [x] El primer stat muestra `8` (el largo real del catálogo), no `12+`.
- [x] El ticker muestra 7 filas con jugador, juego, puntuación con `+` y antigüedad `hace N min`
      creciente hacia abajo.
- [x] Cada juego nombrado en el ticker existe en el catálogo.
- [x] El top de jugadores muestra 5 filas ordenadas de mayor a menor, con `#01` a `#05`, las
      barras decrecientes y el destacado en las tres primeras.
- [x] `VER SALÓN →` navega a `/salon`.
- [x] La sección `// 04` muestra la tarjeta `$0 / SIEMPRE` con sus 6 items, el sello `FREE PLAY`
      y las tres FAQ; `EMPEZAR GRATIS →` navega a `/auth`.
- [x] `INSERTAR MONEDA →` del CTA final navega a `/biblioteca`.
- [x] Recargar `/` dos veces da exactamente las mismas filas en el ticker y en el top.
- [x] Al scrollear, las secciones 01 a 04 y la final aparecen con la transición de `.reveal` y no
      vuelven al estado inicial al scrollear hacia arriba.
- [x] Con `prefers-reduced-motion: reduce`, todas las secciones se ven desde el arranque y ni las
      siluetas, ni la flecha, ni las filas del ticker se animan.
- [x] Con el viewport en 375px, ninguna sección desborda horizontalmente.

**Nav y navegación**

- [x] El nav tiene `Inicio`, `Biblioteca` y `Salón de la Fama`, en ese orden, y **no** tiene
      `Acerca de`.
- [x] `Inicio` está activo en `/` y no en `/biblioteca`.
- [x] `Biblioteca` está activo en `/biblioteca`, `/juego/[id]` y `/jugar/[id]`.
- [x] Lo mismo aplica en el panel mobile a 375px.

**Biblioteca movida (`/biblioteca`)**

- [x] Las 8 tarjetas, el buscador, los chips, el tilt 3D y el estado `NO HAY RESULTADOS` funcionan
      igual que antes de la mudanza.
- [x] La pestaña del navegador muestra un título propio en `/biblioteca`.
- [x] `VOLVER AL VAULT` del detalle, `VOLVER AL VAULT` del modal del reproductor y
      `VOLVER A LA BIBLIOTECA` del salón llevan a `/biblioteca`.
- [x] Iniciar sesión en `/auth` y entrar como invitado redirigen a `/biblioteca`.
- [x] El botón del 404 lleva a `/` y dice `VOLVER AL INICIO`.

### Notas de la verificación

Los 31 criterios se verificaron con Playwright contra `next dev`. Dos salvedades:

- **`/` a 375px desborda 27px** (`scrollWidth` 402 vs 375). No lo causa ninguna sección de la
  landing: es el `.av-mobile-panel` posicionado fuera de pantalla, de SPEC 01. `/biblioteca`, con
  código que esta spec no tocó, mide exactamente lo mismo. Bug preexistente, va a su propia spec.
- Las únicas entradas de consola en `/` y `/biblioteca` son dos warnings de preload de fuentes que
  emite `next/font`, también preexistentes. Cero errores de hidratación.

Dos cosas se agregaron sobre lo que decía la spec, ambas comentadas en el código:

- `.tp-bar` / `.tp-fill` en `globals.css`: el template declara `.tp-bar { position: absolute }` sin
  geometría y nunca define `.tp-fill`, así que la barra no se veía y el criterio de "barras
  decrecientes" era inalcanzable con un port literal.
- `components/reveal.tsx` marca `in` también cuando la sección ya quedó por encima del viewport al
  montar. Sin eso, una restauración de scroll al pie dejaba las secciones de arriba invisibles para
  siempre — el riesgo que la tabla de abajo anota como "si el observer no corre, la página queda en
  blanco".

---

## Decisiones

### Alcance

- **No:** portar `about.jsx`. Es una pantalla entera con formulario, validación y terminal de
  éxito; merece su propia spec. Sin ella, tampoco entra el link `Acerca de` en el nav.
- **No:** portar el bloque `GAMEPAD` ni sus variantes de tema (`.gp-vapor`, `.gp-cabinet`) de
  `home-about/styles.css`. Son 470 líneas que ningún JSX de esa carpeta referencia.
- **Sí:** la sección de precios entra completa. Es parte de `home.jsx` y su CSS ya viene.

### Rutas

- **Sí:** la Home ocupa `/` y la biblioteca se muda a `/biblioteca`. Es la estructura del template
  (nav con `Inicio` + `Biblioteca`) y deja la URL raíz para el landing, que es lo que se comparte.
- **No:** dejar la Home en `/inicio`. Esconder el landing en una URL secundaria contradice para
  qué existe.
- **No:** redirect de `/` viejo a `/biblioteca`. No hay links externos publicados que romper.
- **Sí:** `/biblioteca` gana un `page.tsx` server con `metadata` propia, siguiendo el patrón que
  SPEC 01 ya usa en `/auth`, `/salon` y `/jugar/[id]`. Antes era `/` y no la necesitaba.
- **Sí:** el 404 sigue apuntando a `/`. Es la puerta de entrada; el texto del botón se ajusta.

### Server vs Client

- **Sí:** `app/page.tsx` es Server Component. Con los datos derivados de `lib/games.ts` de forma
  determinista, la landing es HTML estático salvo la animación de scroll.
- **Sí:** `components/reveal.tsx` es la única isla client, un wrapper de ~25 líneas. Aísla el
  `IntersectionObserver` sin arrastrar las siete secciones al bundle del cliente.
- **No:** un `components/home-landing.tsx` client entero como el template. Mandaría al browser JS
  que no hace falta.
- **Sí:** `<Link>` en lugar de `<button onClick={navigate}>` para todos los CTA. Mismo criterio
  que SPEC 01: links reales, con click medio, pestaña nueva y prefetch.

### Datos

- **Sí:** el ticker y el top de jugadores se generan con el LCG de `lib/games.ts` a partir de
  `GAMES` y `PLAYERS`. Que la Home anuncie partidas de juegos que no están en el catálogo sería
  una contradicción visible a un click de distancia.
- **Sí:** el stat de juegos usa `GAMES.length`. El `12+` del template miente sobre un catálogo de
  8.
- **Sí:** la copia de la primera feature nombra juegos del vault en vez de Arkanoid, Tetris y
  Snake. Son marcas reales que el proyecto no aloja.
- **No:** calcular la antigüedad del ticker con `Date.now()`. Daría distinto en servidor y
  cliente; los minutos salen del LCG y se formatean como string fijo.
- **Sí:** seeds nuevos (`1301`, `2711`) distintos de los del detalle y el salón, para que las
  tablas no se repitan entre pantallas.

### Estilos

- **Sí:** port literal de las tres secciones de CSS a `@layer components`, igual que se hizo con
  el resto en SPEC 01. Fidelidad 1:1 y cero riesgo de perder glows y máscaras al traducir.
- **Sí:** extender el bloque `prefers-reduced-motion` con las animaciones nuevas, incluida
  `.reveal`, que sin JS y con motion reducido dejaría la página en blanco.
- **Sí:** el `IntersectionObserver` consulta `matchMedia` y marca `in` de entrada si hay motion
  reducido, además de la regla CSS. El CSS solo no alcanza si el contenido depende de una clase
  que JS nunca agrega.

### Verificación

- **Sí:** además de `npm run build`, `npm run lint` y el checklist de arriba, recorrido con
  Playwright sobre el dev server: `/`, `/biblioteca`, `/juego/caida`, `/jugar/caida`, `/auth`,
  `/salon` y `/juego/no-existe`, con scroll completo en `/` para disparar todos los `.reveal`,
  screenshot de página entera y revisión de la consola.
- **Sí:** repetir `/` con `prefers-reduced-motion: reduce` y con el viewport en 375px.
- **No:** instalar un test runner. Sigue siendo un MVP visual, igual que en SPEC 01.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Mover la biblioteca deja links muertos apuntando a `/` | El paso 8 enumera los cinco destinos; el checklist los verifica uno por uno. |
| `.reveal` empieza en `opacity: 0`: si el observer no corre, la página queda en blanco | El bloque de reduced-motion fuerza `opacity: 1` y el componente marca `in` inmediato cuando matchea. Verificar además que el hero, que no lleva `.reveal`, siga visible sin JS. |
| Datos del ticker generados con `Math.random()` romperían la hidratación | Se reusa el LCG determinista de `seededScores()`. Mismo seed, mismas filas en servidor y cliente. |
| `Date.now()` para "hace N min" daría mismatch servidor/cliente | Los minutos salen del LCG y quedan como string estático. |
| El CSS nuevo pisa clases de las pantallas ya portadas (`.kicker`, `.section-title`) | Antes de portar, verificar que esos selectores no existan ya en `globals.css`; si existen, comparar las reglas en vez de duplicarlas. |
| Las 8 siluetas SVG animadas con `float` en el hero cuestan pintura en móviles | Ya vienen con `pointer-events: none` y `opacity: 0.55`; el bloque de reduced-motion las congela. |

---

## Lo que **no** está en esta spec

- La pantalla Acerca de / Contacto y su formulario.
- El CSS del gamepad y sus variantes de tema.
- La lógica de los juegos, el backend y los leaderboards reales.
- El redirect de compatibilidad de la ruta `/` vieja.
- Tests automatizados y migración del CSS a Tailwind.

Cada uno de esos, si entra, va en su propia spec.
