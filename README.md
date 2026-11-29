# Starbhein — Portafolio

Sitio estático hecho con Astro y TypeScript. Requiere Node.js 24 y pnpm 11.

```sh
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm astro check
```

- `src/pages/`: composición de la página; `src/layouts/` y `src/components/`: estructura y secciones.
- `src/styles/global.css`: variables visuales y estilos adaptables.
- `src/data/sectors.ts`: nombres, textos y claves de los filtros.
- `src/content/projects/`: un archivo Markdown por proyecto; el esquema está en `src/content.config.ts`.

Para añadir un proyecto, duplica un archivo de ejemplo, cambia el título y el orden, y asigna las claves de sector correspondientes. Usa `null` para los campos sin dato (por ejemplo, `repo`) y `capture: true` si debe mostrarse el espacio de captura. El filtro y los conteos se actualizan a partir de la colección.

Coloca el PDF definitivo en `public/CV_Angel_Primo.pdf` para habilitar la descarga.

`pnpm dev` y `pnpm build` regeneran `src/data/logo-points.json` desde `src/assets/logo.svg`. La isla de partículas usa esos polígonos precalculados; no descarga ni interpreta el SVG en el navegador.

Para comprobar las partículas después del build, ejecuta `node scripts/check-particles.mjs <ruta-a-chrome-headless-shell>`. Si `pnpm preview` ya está activo, pasa su URL local como segundo argumento. La prueba guarda las capturas en el directorio temporal que imprime.
