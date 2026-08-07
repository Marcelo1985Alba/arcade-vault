# SPEC 01 — MVP visual: las cinco pantallas de Arcade Vault

> **Estado:** Aprobado
> **Depende de:** ninguna
> **Fecha:** 2026-08-06
> **Objetivo:** Portar las cinco pantallas de `references/templates/` a Next 16 con rutas reales del App Router, sin implementar ningún juego.

---

## Por qué existe esta spec

El template de referencia es una SPA de React 18 por CDN con hash-routing, Babel en el browser y todo el estado en `app.jsx`. Nada de eso sobrevive al pasar a Next 16 App Router: hay que decidir dónde vive cada pantalla, qué es Server Component y qué es Client Component, y cómo se comparte la sesión falsa entre el nav y las pantallas. Esta spec fija esas decisiones antes de escribir código.

Además, el `CLAUDE.md` del repo está desactualizado: describe un scaffold limpio, pero ya existen el theme portado y la biblioteca. El punto de partida real está en la sección siguiente.

---

## Punto de partida real

Ya existe y **no se rehace**:

- `app/globals.css` — port de `references/templates/styles.css` (950 líneas) más `@layer base`/`@layer components`, bloque `prefers-reduced-motion` y el renombre de `#root` a `.av-root`. Cubre las clases de las cinco pantallas: `.av-nav`, `.card`, `.cover-*`, `.av-detail`, `.crt`, `.game-arena`, `.modal`, `.auth-card`, `.podium`, `.hall-table`.
- `app/layout.tsx` — `Press_Start_2P`, `JetBrains_Mono` y `Courier_Prime` vía `next/font/google` mapeadas a `--pixel`/`--mono`, más los divs `av-bg`, `av-noise` y `av-root`.

Existe pero **se refactoriza**:

- `app/page.tsx` — biblioteca funcionando (hero, buscador, chips, grilla, estado vacío) con el array `GAMES` inline, sin tilt 3D en las tarjetas y con el botón JUGAR sin destino.

No existe: `components/`, `lib/`, el nav, el footer y las rutas `/juego/[id]`, `/jugar/[id]`, `/auth`, `/salon`.

---

## Alcance

**Dentro:**

- `lib/games.ts` con el catálogo mock de 8 juegos, las categorías, el pool de jugadores y `seededScores()`, todo tipado.
- `lib/session.ts` + `components/session-provider.tsx`: sesión falsa persistida en `localStorage` (`av_user`) y guardado de puntuaciones (`av_scores`).
- `components/nav.tsx` con links, contador de créditos, botón de sesión y panel mobile con hamburguesa.
- `components/site-footer.tsx` con la línea de copyright del template.
- Ruta `/` — biblioteca (refactor del `page.tsx` actual): buscador, chips de categoría, grilla de tarjetas con tilt 3D, estado vacío.
- Ruta `/juego/[id]` — detalle: portada grande, tags, descripción larga, tira de estadísticas, botones de acción y leaderboard lateral de 10 filas.
- Ruta `/jugar/[id]` — reproductor: HUD (jugador, puntuación, vidas, nivel), marco CRT con arena decorativa animada, pausa, y modal de FIN DEL JUEGO con guardado de puntuación.
- Ruta `/auth` — tarjeta de acceso con pestañas Iniciar Sesión / Crear Cuenta, campos, entrada como invitado y botones sociales decorativos.
- Ruta `/salon` — Salón de la Fama: tabs por juego, podio de tres puestos y tabla de 12 filas, con fila destacada del usuario logueado.
- `app/not-found.tsx` — pantalla 404 con el mismo lenguaje visual, para IDs de juego inexistentes.
- Actualización del `CLAUDE.md` con la estructura y las rutas reales al cerrar la spec.

**Fuera de alcance (para specs futuras):**

- La lógica de cualquiera de los 8 juegos. La arena del reproductor es decorativa.
- Backend, base de datos y autenticación real. El login no valida nada y los botones de Google/GitHub no hacen nada.
- Puntuaciones reales: `seededScores()` genera filas deterministas a partir de un seed; lo que se guarda en `av_scores` no se lee en ninguna pantalla.
- El contador "CRÉDITOS · 03" del nav es un valor fijo, sin economía de créditos detrás.
- Perfil de usuario, avatares, amigos, favoritos y filtros por dificultad.
- Tests automatizados y test runner.
- Migrar el CSS portado a utilidades Tailwind.

---

## Modelo de datos

`lib/games.ts` — catálogo mock, traducción directa de `references/templates/data.jsx`:

```ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameAccent = "cyan" | "magenta" | "yellow" | "green";

export type Game = {
  id: string;        // slug de la URL: "bloque-buster"
  title: string;     // "BLOQUE BUSTER"
  short: string;     // una línea, para la tarjeta
  long: string;      // párrafo, para el detalle
  cat: GameCategory;
  cover: string;     // clase CSS del generador de portada: "cover-bricks"
  color: GameAccent; // acento del botón JUGAR
  best: number;      // mejor puntuación global
  plays: string;     // "12.4K", ya formateado
};

export type ScoreRow = {
  rank: number;
  name: string;      // "PX_KAI"
  score: number;
  date: string;      // "07/03/2026", formato dd/mm/aaaa
};

export type CatFilter = "TODOS" | GameCategory; // estado del chip activo en la biblioteca

export const GAMES: Game[];
export const CATS: readonly CatFilter[];
export const PLAYERS: string[]; // pool de nombres para seededScores
export function getGame(id: string): Game | undefined;
export function seededScores(seed: number, count?: number): ScoreRow[];
```

`lib/session.ts` — sesión falsa:

```ts
export type SessionUser = { name: string }; // nombre en mayúsculas, máximo 10 caracteres

export type SavedScore = {
  game: string;   // Game["id"]
  score: number;
  name: string;
  at: number;     // Date.now()
};

// Claves de localStorage, idénticas a las del template.
export const USER_KEY = "av_user";
export const SCORES_KEY = "av_scores";
```

Convenciones:

- Los 8 juegos, sus textos y sus números salen tal cual de `data.jsx`. No se inventan juegos nuevos.
- `seededScores` conserva el LCG del template (`s = (s * 9301 + 49297) % 233280`) para que las tablas sean deterministas entre servidor y cliente.
- El seed del detalle es `id.length * 17 + 3`; el del salón, `id.length * 23 + 7`. Iguales al template, así las tablas no coinciden entre pantallas.
- Los números se formatean con `toLocaleString("es-AR")` en toda la app.
- Toda lectura de `localStorage` ocurre dentro de `useEffect`, nunca en el render inicial.

---

## Plan de implementación

1. **`lib/games.ts`.** Mover el catálogo, agregar los campos `long` y `plays` que hoy faltan en `page.tsx`, más `CATS`, `PLAYERS`, `getGame()` y `seededScores()`. Prueba manual: `npm run lint` pasa y `app/page.tsx` sigue compilando importando `GAMES` desde `@/lib/games`.
2. **`components/site-footer.tsx` + layout.** Crear el footer con el texto `© 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0`, mover el wrapper `<main className="av-main">` de `page.tsx` a `layout.tsx` y montar el footer debajo. Prueba manual: la biblioteca se ve igual y el footer aparece al pie.
3. **`lib/session.ts` + `components/session-provider.tsx`.** Context client con `user`, `signIn(name)`, `signOut()` y `saveScore(entry)`; hidrata desde `localStorage` en `useEffect`. Montar el provider dentro de `.av-root` en `layout.tsx`. Prueba manual: la app renderiza sin warnings de hidratación en la consola del dev server.
4. **`components/nav.tsx`.** Client Component con `usePathname()` para el estado activo, links a `/` y `/salon`, contador de créditos, botón de sesión (`Iniciar Sesión` o `NOMBRE ▾` que desloguea) y panel mobile con backdrop. Montar arriba del `<main>` en `layout.tsx`. Prueba manual: en <900px la hamburguesa abre y cierra el panel.
5. **`components/game-card.tsx`.** Extraer la tarjeta de `page.tsx` como un `Link` a `/juego/[id]`, con el JUGAR convertido en `<span className="btn">` y el tilt 3D en `onMouseMove`/`onMouseLeave` salteado si `matchMedia("(prefers-reduced-motion: reduce)")` matchea. Prueba manual: el mouse inclina la tarjeta, Tab la enfoca una sola vez y el click lleva al detalle (404 hasta el paso 6).
6. **`app/juego/[id]/page.tsx`.** Server Component: `const { id } = await params`, `notFound()` si el juego no existe, portada, tags, descripción larga, tira de estadísticas, botones (`JUGAR AHORA` a `/jugar/[id]`, `VOLVER AL VAULT` a `/`) y leaderboard de 10 filas con `seededScores`. Incluye `generateMetadata()` con el título del juego. Prueba manual: `/juego/caida` muestra CAÍDA con su tabla y la pestaña dice CAÍDA.
7. **`app/not-found.tsx`.** Pantalla 404 con tipografía pixel y botón de vuelta a `/`. Prueba manual: `/juego/inexistente` la muestra en vez del 404 por defecto de Next.
8. **`app/jugar/[id]/page.tsx` + `components/game-player.tsx`.** La página resuelve `params` y hace `notFound()`; el componente client tiene el HUD, el intervalo de 220ms que suma puntos, subida de nivel cada 2500 puntos, pausa, el marco CRT con la arena decorativa y el modal de fin con guardado. Prueba manual: la puntuación sube, PAUSA la congela y FIN abre el modal.
9. **`app/auth/page.tsx` + `components/auth-form.tsx`.** La página exporta `metadata` y monta el componente client: dos pestañas, los tres campos (correo solo en Crear Cuenta), envío que llama a `signIn()` y redirige a `/` con `useRouter()`, botón de invitado y los dos botones sociales inertes. Prueba manual: entrar como `px_kai` deja `PX_KAI ▾` en el nav tras recargar.
10. **`app/salon/page.tsx` + `components/hall-of-fame.tsx`.** La página exporta `metadata` y monta el componente client: tabs por juego, podio de tres puestos y tabla de 12 filas con `animationDelay` escalonado; si hay usuario, agrega la fila `▸ TU MEJOR MARCA EN …`. Prueba manual: cambiar de tab cambia la tabla; sin sesión no aparece la fila amarilla.
11. **Actualizar `CLAUDE.md`.** Reemplazar la sección "Estado del repo" por la estructura real (`app/`, `components/`, `lib/`), listar las cinco rutas y dejar anotado que el CSS de `globals.css` es un port de `references/templates/styles.css`.

---

## Criterios de aceptación

**Build y rutas**

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores ni warnings.
- [ ] Las cinco rutas responden 200: `/`, `/juego/caida`, `/jugar/caida`, `/auth`, `/salon`.
- [ ] `/juego/no-existe` y `/jugar/no-existe` muestran la pantalla 404 propia, con el botón de vuelta a `/` funcionando.
- [ ] La consola del navegador no muestra errores ni warnings de hidratación en ninguna de las cinco rutas.
- [ ] El título de la pestaña cambia por ruta: el del juego en `/juego/[id]`, y uno propio en `/auth`, `/salon` y `/jugar/[id]`.
- [ ] Ningún archivo de `references/templates/` fue modificado.

**Chrome compartido (nav, footer, mobile)**

- [ ] El nav marca `Biblioteca` como activo en `/`, `/juego/[id]` y `/jugar/[id]`, y `Salón de la Fama` en `/salon`.
- [ ] El nav muestra el contador `CRÉDITOS · 03` en desktop.
- [ ] El logo del nav navega a `/` desde cualquier ruta.
- [ ] Con el viewport en 375px de ancho, la hamburguesa abre el panel lateral y al elegir un link navega y lo cierra.
- [ ] Con el viewport en 375px, hacer click en el backdrop cierra el panel sin navegar.
- [ ] El footer con `© 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0` aparece en las cinco rutas.
- [ ] Con `prefers-reduced-motion: reduce` activo, la grilla del fondo y el parpadeo del título dejan de animarse y la app sigue navegable.

**Biblioteca (`/`)**

- [ ] Se renderizan las 8 tarjetas del catálogo con la categoría en la esquina de la portada.
- [ ] Escribir `ser` en el buscador deja una sola tarjeta (SERPENTINA).
- [ ] El chip PUZZLE deja una sola tarjeta y el chip VERSUS deja una sola tarjeta.
- [ ] Combinar el chip ARCADE con la búsqueda `ca` deja una sola tarjeta (CAÍDA).
- [ ] Buscar `zzz` muestra el bloque "NO HAY RESULTADOS".
- [ ] Mover el mouse sobre una tarjeta la inclina y sacarlo la devuelve a su posición.
- [ ] Hacer click en una tarjeta navega a `/juego/<id>` del juego clickeado.
- [ ] Hacer click en el botón JUGAR de una tarjeta navega al mismo destino que la tarjeta, sin doble navegación.

**Detalle (`/juego/[id]`)**

- [ ] `/juego/caida` muestra el título CAÍDA, su descripción larga y `184.220` como mejor global.
- [ ] Muestra los cuatro tags: la categoría del juego, `1 JUGADOR`, `TECLADO / TÁCTIL` y `RETRO 1985`.
- [ ] La tira de estadísticas muestra Partidas `31.8K`, Mejor global en magenta y Dificultad con las cinco estrellas.
- [ ] El leaderboard lateral tiene 10 filas, numeradas de `#01` a `#10` y ordenadas de mayor a menor puntuación.
- [ ] Las tres primeras filas del leaderboard tienen el destacado oro, plata y bronce.
- [ ] `JUGAR AHORA` navega a `/jugar/caida` y `VOLVER AL VAULT` navega a `/`.
- [ ] Recargar `/juego/caida` muestra exactamente el mismo leaderboard que antes de recargar.

**Reproductor (`/jugar/[id]`)**

- [ ] La puntuación del HUD aumenta sola cada ~220ms.
- [ ] El HUD muestra `INVITADO` como jugador sin sesión y el nombre del usuario con sesión iniciada.
- [ ] El HUD muestra 3 corazones en Vidas y `01` en Nivel al entrar.
- [ ] Al superar los 2500 puntos, el Nivel pasa de `01` a `02`.
- [ ] La barra inferior del CRT muestra `SEÑAL OK` y el título del juego actual.
- [ ] `PAUSA` detiene el contador y muestra el cartel EN PAUSA; `REANUDAR` lo reactiva.
- [ ] `SALIR` navega a `/juego/<id>` del juego actual.
- [ ] `FIN` abre el modal con la puntuación final formateada.
- [ ] En el modal, `GUARDAR PUNTUACIÓN` lo reemplaza por `▸ PUNTUACIÓN GUARDADA_` y agrega una entrada `{ game, score, name, at }` en `localStorage.av_scores`.
- [ ] En el modal, el campo de nombre pasa a mayúsculas y corta a 10 caracteres al tipear.
- [ ] `JUGAR DE NUEVO` deja la puntuación en 0, las vidas en 3 y el nivel en `01`, y el contador vuelve a correr.
- [ ] `VOLVER AL VAULT` desde el modal navega a `/`.
- [ ] Navegar fuera de `/jugar/[id]` detiene el intervalo: volver a entrar arranca la puntuación desde 0 y no salta de a saltos dobles.

**Auth (`/auth`)**

- [ ] La pestaña CREAR CUENTA agrega el campo de correo y INICIAR SESIÓN lo saca.
- [ ] El texto del botón principal cambia entre `ENTRAR AL VAULT` y `CREAR Y JUGAR` según la pestaña.
- [ ] Entrar con usuario `px_kai` redirige a `/` y el nav pasa a mostrar `PX_KAI ▾`.
- [ ] Enviar el formulario con el usuario vacío inicia sesión como `PLAYER1`.
- [ ] `JUGAR COMO INVITADO` redirige a `/` y el nav sigue mostrando `Iniciar Sesión`.
- [ ] Los botones GOOGLE y GITHUB no navegan ni cambian el estado de la sesión.
- [ ] Recargar la página con sesión iniciada mantiene `PX_KAI ▾` en el nav.
- [ ] Hacer click en `PX_KAI ▾` cierra la sesión, el nav vuelve a `Iniciar Sesión` y `localStorage.av_user` queda vacío.

**Salón de la Fama (`/salon`)**

- [ ] Hay un tab por cada uno de los 8 juegos y el primero está activo al entrar.
- [ ] Cambiar de tab cambia el podio y las 12 filas de la tabla.
- [ ] El podio muestra tres puestos con el `01` al centro, y sus nombres coinciden con las filas `#01`, `#02` y `#03` de la tabla.
- [ ] La tabla tiene 12 filas ordenadas de mayor a menor puntuación, con cabecera RANGO / JUGADOR / PUNTUACIÓN / FECHA.
- [ ] Con sesión iniciada aparece la fila `▸ TU MEJOR MARCA EN <JUEGO>` en amarillo; sin sesión no aparece.
- [ ] El texto de esa fila usa el título del juego del tab activo.
- [ ] `VOLVER A LA BIBLIOTECA` navega a `/`.

---

## Decisiones

### Estructura y ruteo

- **Sí:** rutas reales del App Router (`/`, `/juego/[id]`, `/jugar/[id]`, `/auth`, `/salon`). URLs compartibles y el nav resuelve el activo con `usePathname()`.
- **No:** replicar el hash-routing con estado de `app.jsx`. Desperdicia el App Router y complica agregar rutas.
- **Sí:** rutas en español, consistentes con el idioma de toda la interfaz.
- **Sí:** `components/` y `lib/` en la raíz, importados con el alias `@/`. Es la convención más común en Next y el `tsconfig.json` ya apunta ahí.
- **No:** mover todo a `src/`. Obliga a tocar el scaffold existente sin ganancia.
- **Sí:** una sola spec para las cinco pantallas. Comparten CSS, datos y ruteo; partirlas duplicaría el contexto sin agregar decisiones.
- **Sí:** pantalla `app/not-found.tsx` propia. El template no la tiene, pero con rutas dinámicas un ID inválido es alcanzable escribiendo la URL.
- **Sí:** `export const metadata` con título propio en `/auth`, `/salon` y `/jugar/[id]`, y `generateMetadata()` en `/juego/[id]` para que la pestaña muestre el nombre del juego. Ya hay un `metadata` base en `layout.tsx` del que heredan.
- **No:** metadata propia en `/`. Es la home y el título del layout (`Arcade Vault · Portal Retro`) ya es el correcto.

### Server vs Client Components

- **Sí:** detalle y reproductor son Server Components que resuelven `params` (async en Next 16) y llaman a `notFound()`; el reproductor delega lo interactivo a `components/game-player.tsx`.
- **Sí:** en `/auth`, `/salon` y `/jugar/[id]` el `page.tsx` es un Server Component mínimo que solo exporta `metadata` y renderiza el componente client con todo el contenido. Un Client Component no puede exportar `metadata`; el wrapper cuesta seis líneas y evita perder el título de la pestaña.
- **Sí:** `/` queda como Client Component entero, sin wrapper. Es la única ruta que no necesita metadata propia.
- **No:** partir esas pantallas en islas de interactividad más finas. Su contenido es interactivo de punta a punta y el ahorro de JS sería nulo.
- **Sí:** `layout.tsx` sigue siendo Server Component. Solo `components/nav.tsx` y `components/session-provider.tsx` llevan `"use client"`, montados como hijos.
- **Sí:** `lib/games.ts` es un módulo neutro, sin `"use client"` ni `import "server-only"`. Lo importan las cinco pantallas de los dos lados de la frontera; marcarlo romperia la mitad.

### Estilos

- **Sí:** portar `styles.css` casi tal cual a `app/globals.css`. Fidelidad visual 1:1 y cero riesgo de perder scanlines, máscaras y keyframes al traducirlos.
- **No:** reescribir el CSS con utilidades Tailwind. Es trabajo grande sin beneficio visible en un MVP; queda para otra spec si molesta.
- **Sí:** `next/font/google` para Press Start 2P y JetBrains Mono. Ya está hecho en `layout.tsx`; evita el request externo y el FOUT del `<link>` del template.
- **Sí:** `toLocaleString("es-AR")` en toda la app, alineado con el código ya escrito en `page.tsx`. El template usaba `es-ES`, que **no agrupa los números de cuatro cifras**: la mejor puntuación de SERPENTINA se ve `7820` en el template y `7.820` en el port. Es la única diferencia visible entre ambos, verificada con Playwright contra el template renderizado, y se acepta a propósito: el formato correcto para el idioma de la interfaz gana sobre la fidelidad literal al template.

### Interacción

- **Sí:** la tarjeta de la biblioteca es un `<Link>` a `/juego/[id]` y el "botón" JUGAR de adentro es un `<span className="btn">` decorativo, no un `<button>`. Un `<button>` dentro de un `<a>` es HTML inválido y deja dos destinos de teclado para la misma acción; con un span hay un solo control enfocable por tarjeta y desaparece el `stopPropagation` del template.
- **No:** tarjeta con `onClick` + `router.push()` como el template. Pierde el `<a>` real: ni click medio, ni abrir en pestaña nueva, ni prefetch.
- **Sí:** el tilt 3D consulta `matchMedia("(prefers-reduced-motion: reduce)")` antes de escribir el `transform` inline. El bloque de reduced-motion de `globals.css` no puede pisar un estilo inline puesto por JS.
- **Sí:** simulación completa en el reproductor (puntaje autoincremental, pausa, modal de fin). Es lo que hace visibles todos los estados de la UI sin juego real.
- **No:** cartel de "próximamente" dentro del CRT. Ensucia la maqueta.
- **Sí:** las vidas del HUD quedan fijas en 3 y el nivel sube cada 2500 puntos, igual que el template. No hay nada que reste vidas porque no hay juego que las pierda; inventar una lógica de vidas sería simular una mecánica inexistente.
- **Sí:** el buscador y los chips de la biblioteca son estado local; volver del detalle reinicia el filtro. Sincronizarlos con `searchParams` es otra decisión (historial, scroll, links compartibles) que no vale la pena abrir en un MVP.
- **Sí:** accesibilidad mínima consistente: `type="button"` en todo botón que no envía formulario, `aria-pressed` en los chips y tabs, `aria-label` en el buscador, y `aria-hidden` en las capas decorativas (`av-bg`, `av-noise`, iconos). No hay auditoría WCAG completa en esta spec.

### Datos y sesión

- **Sí:** sesión falsa en `localStorage` con las claves `av_user` y `av_scores` del template, hidratada en `useEffect`. En el primer paint el nav muestra `Iniciar Sesión` aunque haya sesión guardada; es un parpadeo aceptable a cambio de no tener errores de hidratación.
- **No:** cookies o sesión en servidor. Implica backend, que está fuera de alcance.
- **Sí:** `/jugar/[id]` es pública. Sin sesión se juega como `INVITADO`; pedir login para ver una maqueta sería fricción inventada.
- **Sí:** `JUGAR COMO INVITADO` deja la sesión en `null` y redirige a `/`, como el `onLogin(null)` del template. El invitado no es un usuario: el nav sigue ofreciendo iniciar sesión y el salón no muestra la fila amarilla.
- **Sí:** enviar el formulario de auth con el usuario vacío inicia sesión como `PLAYER1`, y el nombre se normaliza a mayúsculas cortado a 10 caracteres. Es el fallback del template y evita tener que validar formularios en un MVP visual.
- **Sí:** `av_scores` se escribe aunque ninguna pantalla lo lea. Cierra el flujo del modal de fin y deja los datos listos para la spec que conecte los leaderboards de verdad.
- **Sí:** el catálogo se copia entero de `data.jsx`, con los mismos 8 juegos, textos y números. Inventar juegos nuevos rompería la comparación visual contra el template.

### Verificación

- **Sí:** verificación con `npm run build`, `npm run lint` y el checklist manual de arriba.
- **No:** instalar Playwright. Suma dependencias a un MVP que es puramente visual.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Error de hidratación al leer `localStorage` durante el render | La sesión arranca en `null` y se hidrata en `useEffect`. El servidor y el primer render del cliente siempre coinciden. |
| `seededScores` con `Math.random()` daría tablas distintas en servidor y cliente | Conserva el LCG determinista del template. El mismo seed da siempre las mismas filas. |
| `params` es solo async en Next 16 y las rutas tipadas son globales | `await params` en `/juego/[id]` y `/jugar/[id]`. Si TS no encuentra `PageProps<"/juego/[id]">`, regenerar tipos con `npx next typegen`. |
| El CSS portado y las utilidades de Tailwind pisándose entre sí | `globals.css` ya envuelve las reglas en `@layer base`/`@layer components`, así que `utilities` gana. No sacar las capas. |
| El intervalo de 220ms del reproductor queda vivo al navegar | El `useEffect` devuelve `clearInterval`. Verificar que salir de `/jugar/[id]` no deja el timer corriendo. |
| `localStorage` deshabilitado (modo privado, cookies bloqueadas) | Toda lectura y escritura va dentro de `try/catch`, igual que en `app.jsx`. Sin persistencia la app sigue funcionando en memoria. |
| El `transform` inline del tilt ignora `prefers-reduced-motion` | El handler consulta `matchMedia` antes de escribir el estilo. El CSS no puede pisar un inline style. |
| Anidar el botón JUGAR dentro del `<Link>` de la tarjeta produce HTML inválido | El botón pasa a ser un `<span className="btn">` decorativo. Un solo control enfocable por tarjeta. |

---

## Lo que **no** está en esta spec

- La lógica de los juegos. Ninguno de los 8 se puede jugar al terminar.
- Backend, base de datos y autenticación real.
- Leaderboards reales: las tablas son generadas y las puntuaciones guardadas no se leen en ninguna pantalla.
- Economía de créditos.
- Perfil de usuario, favoritos y filtros por dificultad.
- Tests automatizados.
- Migración del CSS a Tailwind.

Cada uno de esos, si entra, va en su propia spec.
