# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Estado del repo

`arcade-vault` es un MVP **visual**: las seis pantallas están portadas y navegables, pero ninguno
de los 8 juegos se puede jugar. La arena del reproductor es decorativa, no hay backend ni
autenticación real, y las tablas de puntuaciones se generan con un LCG determinista.

```
app/
  layout.tsx            # fuentes, metadata base, capas de fondo, Nav + <main> + SiteFooter
  globals.css           # port de references/templates/styles.css (ver "Estilos")
  page.tsx              # /            landing (Server Component; isla client: Reveal)
  biblioteca/page.tsx   # biblioteca   Server wrapper → components/game-library.tsx
  juego/[id]/page.tsx   # detalle      Server Component + generateMetadata()
  jugar/[id]/page.tsx   # reproductor  Server wrapper → components/game-player.tsx
  auth/page.tsx         # acceso       Server wrapper → components/auth-form.tsx
  salon/page.tsx        # salón        Server wrapper → components/hall-of-fame.tsx
  not-found.tsx         # 404 propia, alcanzable con cualquier id de juego inválido
components/             # nav, site-footer, session-provider, game-card, game-library,
                        # mini-card, reveal, game-player, auth-form, hall-of-fame
lib/
  games.ts              # catálogo mock, getGame(), seededScores(), recentActivity(),
                        # topPlayers() — módulo neutro
  session.ts            # sesión falsa en localStorage (av_user, av_scores)
references/templates/   # la SPA original de React por CDN. NO se modifica; está fuera del lint
  home-about/           # variante del template con landing + acerca de. Solo se portó la landing
```

Las rutas van **en español** y son reales del App Router: `/`, `/biblioteca`, `/juego/[id]`,
`/jugar/[id]`, `/auth`, `/salon`. `params` es async (Next 16), así que las dos dinámicas hacen
`await params` y `notFound()` si el id no existe.

La **landing** vive en `/` y la biblioteca en `/biblioteca`. Todos los "volver" apuntan a
`/biblioteca` (detalle, modal del reproductor, salón, y el redirect de `/auth`); el único que
vuelve a `/` es el 404.

**Server vs Client.** `layout.tsx` sigue siendo Server Component; solo `nav.tsx` y
`session-provider.tsx` llevan `"use client"`, montados como hijos. Las pantallas interactivas de
punta a punta (`/biblioteca`, `/auth`, `/salon`, `/jugar/[id]`) tienen un `page.tsx` mínimo que
solo exporta `metadata` y renderiza el client — un Client Component no puede exportar `metadata`.
La landing es la excepción: es Server Component entera porque sus datos son deterministas, y lo
único que necesita JS es la animación de aparición al scrollear, aislada en `components/reveal.tsx`
(la única isla client de la Home).

**Sesión.** `components/session-provider.tsx` expone `useSession()` con `user`, `signIn(name)`,
`signOut()` y `saveScore(entry)`. Arranca en `null` y se hidrata desde `localStorage` en un
`useEffect`: leerlo durante el render daría error de hidratación. El precio es que el nav muestra
`Iniciar Sesión` en el primer paint aunque haya sesión guardada. `signIn()` normaliza el nombre
(mayúsculas, 10 caracteres, `PLAYER1` si viene vacío). Lo que se guarda en `av_scores` todavía no
lo lee ninguna pantalla.

**Datos.** El catálogo sale tal cual de `references/templates/data.jsx`. `seededScores()` conserva
el LCG del template (`s = (s * 9301 + 49297) % 233280`) para que servidor y cliente rendericen las
mismas filas. Los seeds difieren por pantalla a propósito: `id.length * 17 + 3` en el detalle,
`id.length * 23 + 7` en el salón, `1301` en el ticker de la landing y `2711` en su top de
jugadores. Ese ticker nunca usa `Date.now()`: los minutos ("hace 12 min") salen del mismo LCG, o
habría mismatch entre servidor y cliente. Los números se formatean con `toLocaleString("es-AR")` en toda
la app.

## Estilos

`app/globals.css` es un **port casi literal** de `references/templates/styles.css` (~950 líneas)
más las secciones `HOME PAGE`, `ACTIVITY` y `PRICING` de
`references/templates/home-about/styles.css`: mismas clases, mismos keyframes, mismas máscaras y
scanlines. Se portó tal cual a propósito — reescribirlo con utilidades de Tailwind es trabajo
grande sin beneficio visible, y queda para su propia spec. Adaptaciones respecto del original:

- `#root` (el div de la SPA) pasó a ser `.av-root`, el wrapper que monta `app/layout.tsx`.
- Las reglas viven en `@layer base` / `@layer components` para que las utilidades de Tailwind
  puedan pisarlas. **No sacar las capas**: sin ellas el CSS suelto le gana a `utilities`.
- Se agregó el bloque `prefers-reduced-motion` y `.crt-bottom .led.dead` (el LED de la 404).
- `.tp-bar` y `.tp-fill` (las barras del top de la landing) son agregado propio: el template
  declara `.tp-bar { position: absolute }` sin geometría y nunca define `.tp-fill`, así que la
  barra no se veía.
- El bloque `GAMEPAD` de `home-about/styles.css` (~470 líneas de `.gp*` / `.dp*` / `.ab*`) **no**
  se portó: no lo usa ningún JSX de esa carpeta. Tampoco la sección `ABOUT PAGE`.

Al escribir componentes nuevos, usar las clases que ya existen antes de inventar utilidades. El
tilt 3D de las tarjetas consulta `matchMedia("(prefers-reduced-motion: reduce)")` **antes** de
escribir el `transform` inline: el CSS no puede pisar un estilo inline puesto por JS.

## Comandos

```bash
npm run dev      # dev server (Turbopack por defecto en Next 16)
npm run build    # build de producción (NO corre lint)
npm start        # sirve el build de producción
npm run lint     # eslint directo (ESLint 9 flat config)
```

No hay test runner instalado. Si hace falta uno, seguir las guías empaquetadas en
`node_modules/next/dist/docs/01-app/02-guides/testing/` (vitest, jest, playwright, cypress) antes
de elegir e instalar.


## Skills
Usar siempre /frontend-design para diseñar la interfaz del usuario

## Toolchain: lo que difiere de lo esperable

- **Next.js 16.3** — leer siempre la guía correspondiente en `node_modules/next/dist/docs/` antes
  de escribir código (ver `@AGENTS.md`). Cambios que rompen respecto de versiones anteriores:
  `params`/`searchParams`/`cookies()`/`headers()`/`draftMode()` son **solo async**;
  `middleware.ts` pasó a llamarse `proxy.ts` (runtime `nodejs`, sin `edge`);
  `next lint` no existe más (de ahí `"lint": "eslint"`); Turbopack es el bundler por defecto.
  El detalle completo está en `01-app/02-guides/upgrading/version-16.md`.
- **Rutas tipadas** — `layout.tsx` usa `LayoutProps<"/">`, un tipo **global** generado por Next
  (`.next/types`, vía `next dev`/`next build`/`npx next typegen`); no se importa de ningún módulo.
  Los equivalentes son `PageProps<"/ruta">` y `RouteContext<"/ruta">`. Si TS se queja de que no
  existen, falta regenerar los tipos.
- **Tailwind v4 CSS-first** — no hay `tailwind.config.*`. El theme se define en `app/globals.css`
  con `@import "tailwindcss"` + bloque `@theme inline`. Las variables crudas viven en `:root`
  (`--bg`, `--ink`, `--cyan`, `--magenta`, `--yellow`, `--green`, `--gold`, `--line`…) y el bloque
  `@theme inline` las expone a Tailwind; los acentos llevan prefijo `neon-` (`--color-neon-cyan`)
  para no chocar con las escalas que Tailwind ya trae. Las fuentes (Press Start 2P, JetBrains Mono,
  Courier Prime) las inyecta `next/font` desde `app/layout.tsx` y se mapean a `--pixel`/`--mono`.
  Tocar tokens de diseño en ese CSS, no en un config JS.
- **Alias de imports** — `@/*` apunta a la raíz del repo (`tsconfig.json`), así que se importa como
  `@/components/...`, `@/lib/...` o `@/app/...`.
- **Sin dark mode** — el theme es oscuro y único. No hay `prefers-color-scheme`, ni toggle, ni
  variantes `dark:`. Lo que sí hay es un bloque `prefers-reduced-motion: reduce` al final de
  `globals.css` que apaga la grilla del fondo, el parpadeo del título y las animaciones del CRT.

## Verificar cambios en runtime

`next dev` reenvía errores y warnings de la consola del browser a la terminal, y escribe PID/puerto
en `.next/dev/lock` (un segundo `next dev` imprime la URL del server ya corriendo en vez de
duplicarlo). El dev server también expone un MCP server en `/_next/mcp` con herramientas
`get_compilation_issues` y `compile_route`, que permiten chequear compilación sin correr un
`next build` completo.

## Notas de git

El bloque `<!-- BEGIN:nextjs-agent-rules -->` de `AGENTS.md` lo regenera `next dev`. Si aparece como
cambio sin commitear, commitearlo junto al trabajo en vez de borrarlo — borrarlo solo lo recrea.
