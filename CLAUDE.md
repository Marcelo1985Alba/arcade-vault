# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Estado del repo

`arcade-vault` es hoy un scaffold limpio de `create-next-app` (App Router + TypeScript + Tailwind v4).
Todo el código de la app vive en `app/` (`layout.tsx`, `page.tsx`, `globals.css`). No hay `src/`,
ni `lib/`, ni rutas dinámicas, ni API routes todavía: al agregar features hay que decidir la
estructura, no descubrirla.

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
  con `@import "tailwindcss"` + bloque `@theme inline`; las variables de fuente
  (`--font-geist-sans`, `--font-geist-mono`) las inyecta `next/font` desde `app/layout.tsx` y se
  mapean ahí a `--font-sans`/`--font-mono`. Tocar tokens de diseño en ese CSS, no en un config JS.
- **Alias de imports** — `@/*` apunta a la raíz del repo (`tsconfig.json`), así que un archivo en
  `app/` se importa como `@/app/...`.
- **Dark mode** — vía `prefers-color-scheme` en CSS (variables `--background`/`--foreground`) más
  variantes `dark:` en las clases. No hay toggle ni clase en `<html>`.

## Verificar cambios en runtime

`next dev` reenvía errores y warnings de la consola del browser a la terminal, y escribe PID/puerto
en `.next/dev/lock` (un segundo `next dev` imprime la URL del server ya corriendo en vez de
duplicarlo). El dev server también expone un MCP server en `/_next/mcp` con herramientas
`get_compilation_issues` y `compile_route`, que permiten chequear compilación sin correr un
`next build` completo.

## Notas de git

El bloque `<!-- BEGIN:nextjs-agent-rules -->` de `AGENTS.md` lo regenera `next dev`. Si aparece como
cambio sin commitear, commitearlo junto al trabajo en vez de borrarlo — borrarlo solo lo recrea.
