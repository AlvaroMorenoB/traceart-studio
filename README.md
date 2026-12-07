# Karta

*(antes TraceArt Studio)*

Editor de pósters de carreras: eliges tu carrera (o subes un `.gpx`) y diseñas tu lámina (plantillas, colores, calles reales de OpenStreetMap, perfil de elevación, estadísticas) y la exportas en PNG o SVG.

## Puesta en marcha

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # comprueba tipos y genera /dist para producción
npm run typecheck  # solo comprobación de tipos
npm run build:races    # regenera los recorridos de las carreras precargadas desde sus mapas oficiales
npm run build:streets  # vuelve a descargar las calles precargadas de las rutas de ejemplo
```

`Version3-referencia.html` es la versión original en un único archivo; se conserva como referencia (se puede abrir en `http://localhost:5173/Version3-referencia.html` con el servidor de desarrollo).

## Marca

- Originales en `public/brand/` (`karta-symbol.png`, `karta-wordmark.png`, `karta-logo.png`) y favicon en `public/favicon.svg`.
- Versiones vectoriales en `src/shared/brand/logo.ts` (`SYMBOL`, `LOGO`, `WORDMARK`) y componente `BrandLogo` para la interfaz.
- Coral de marca: `#FF5A47`. Tinta: `#0B0D10`.
- Cada póster lleva en el pie la firma "Hecho con Karta" (`showBranding` en `PosterSettings`; capa `BrandLayer`).

## Guardado, deshacer y enlaces

- **Guardado automático:** el diseño (ajustes, plantilla, tiempo y recorrido) se guarda en el navegador (`localStorage`) y se recupera al volver (`src/features/editor/persistence.ts`).
- **Deshacer / rehacer:** ⌘Z / ⌘⇧Z (Ctrl+Z / Ctrl+Y) o los botones de la cabecera. Los cambios seguidos se agrupan en un paso (`history.ts`).
- **Enlace para compartir** (`#d=…`): con una carrera precargada lleva el diseño completo; con una ruta propia solo el estilo, nunca el recorrido ni los textos personales. Si quien lo abre tenía un diseño, se guarda una copia y puede recuperarlo.
- **En la pared:** la vista previa puede mostrar el póster enmarcado (negro, roble o blanco) y descargarlo como JPG 4:5 para redes (`src/features/mockup/`).

## Importar desde Strava (opcional)

1. Crea una app en <https://www.strava.com/settings/api>. En *Authorization Callback Domain* pon el dominio de la web (o `localhost` para desarrollo).
2. Copia `.env.example` a `.env.local` y rellena `VITE_STRAVA_CLIENT_ID` y `STRAVA_CLIENT_SECRET`. En producción, pon las mismas variables en el hosting.
3. La clave secreta solo la usa la función `api/strava/token.ts` (formato de funciones de Vercel; en desarrollo la sirve Vite). El navegador recibe un token de acceso que vive en la pestaña (`sessionStorage`) y caduca a las 6 h.

Sin `VITE_STRAVA_CLIENT_ID` el botón no aparece. Las apps nuevas de Strava solo admiten **un atleta** hasta que Strava las revisa: hay que pedir la ampliación en su formulario antes de abrirlo al público, y seguir su guía de marca (botón "Connect with Strava" oficial y logo "Powered by Strava").

## Añadir una carrera

1. Añade su mapa oficial a `RACES` en `scripts/build-race-routes.mjs`: un Google My Maps (`mid` + nombre de la línea) o un GPX/KML oficial guardado en `scripts/race-sources/` (`file`).
2. `npm run build:races -- <id>` y añade el id a `PRESETS` en `scripts/build-preset-streets.mjs`; después `npm run build:streets -- <id>`.
3. Añade la carrera a `src/features/races/catalog.ts` con el desnivel que imprime el script.

## Datos y licencias

- **Calles:** datos de OpenStreetMap (licencia ODbL). La atribución "© OpenStreetMap contributors" es obligatoria: aparece en el póster cuando usa calles reales (`AttributionLayer`) y en el panel de Mapa.
- **Recorridos de carreras:** trazados a partir de los mapas oficiales que publica cada organización; la altitud viene del modelo digital del terreno Copernicus DEM (vía Open-Meteo). Solo se usan el nombre de la carrera y su recorrido, nunca logotipos ni marcas.
- **Tipografías:** Inter, Oswald y Cormorant Garamond (licencia OFL), alojadas en el proyecto con `@fontsource` (`src/shared/fonts/`). No se usa Google Fonts. Al exportar, la fuente del póster se incrusta en el PNG/SVG (`src/shared/fonts/embed.ts`).

## Stack

- **Vite** + **React 18** + **TypeScript**
- **Tailwind CSS v4** (plugin de Vite; estilos globales en `src/styles/index.css`)
- **Zustand** para el estado global (pequeño, sin boilerplate, fácil de dividir en "slices")
- Alias `@/` → `src/`

## Arquitectura

El código está organizado **por funcionalidad** (`features/`). Cada feature agrupa su lógica, su estado y sus componentes. `shared/` contiene lo genérico que no sabe nada del dominio.

```
src/
├── app/                  Composición de la app (App.tsx) y configuración global (config.ts)
├── data/routes/          Datos estáticos (ruta predeterminada de Madrid, codificada en deltas)
├── styles/               CSS global + Tailwind
├── shared/
│   ├── lib/              Utilidades puras: color, formato, matemáticas, descarga, paths SVG…
│   └── ui/               Componentes de UI genéricos: Section, Field, Segmented, Toggle, Slider, ColorSwatches, Icon
└── features/
    ├── route/            Dominio GPS: tipos, parseo GPX, análisis (distancia, ritmo, desnivel), proyección
    ├── streets/          Calles de fondo: descarga OSM (Overpass), calles abstractas, store de estado
    ├── poster/           Motor del póster
    │   ├── catalog/      Catálogos: formatos, tipografías, colores, paletas
    │   ├── types.ts      PosterSettings: el diseño completo, serializable a JSON
    │   ├── layout.ts     Maquetación pura (posición de cada bloque)
    │   ├── model.ts      Funciones puras: ajustes + ruta → qué dibujar (las usan póster y miniaturas)
    │   ├── usePosterModel.ts  Lo mismo para el póster principal, con caché por partes
    │   └── components/   PosterSvg (capas) y PosterPreview (marco en pantalla)
    ├── templates/        Catálogo de plantillas y miniaturas
    ├── export/           Exportación SVG / PNG
    └── editor/           Store del editor (Zustand), panel lateral y sus secciones
```

### Flujo de datos

```
GPX / ruta por defecto ─▶ editor/store (route + settings)
                                  │
                                  ▼
           usePosterModel  ◀── streets/store (calles OSM)
     (análisis, layout, proyección, colores, capas)
                                  │
                                  ▼
                 PosterSvg ─▶ export (SVG / PNG)
```

### Principios

1. **Lógica pura separada de React.** `route/`, `poster/layout.ts`, `poster/routeColors.ts`, `streets/generated.ts` y `shared/lib` son funciones puras: fáciles de testear y reutilizables (p. ej. para renderizar en un servidor para imprenta).
2. **`PosterSettings` es la fuente de verdad del diseño.** Es un objeto JSON plano: se podrá guardar, compartir por URL, asociar a un pedido o enviar a un backend sin transformaciones.
3. **El SVG del póster no contiene UI.** `PosterSvg` es exactamente lo que se exporta.
4. **Catálogos como datos.** Añadir una plantilla, paleta, color, formato o tipografía = añadir una entrada en `templates/catalog.ts` o `poster/catalog/*`.
5. **Las dependencias van hacia abajo:** `app → features → shared`. `shared/` nunca importa de `features/`.

## Cómo extender

| Quiero…                         | Dónde                                                                 |
| ------------------------------- | --------------------------------------------------------------------- |
| Una plantilla nueva             | `src/features/templates/catalog.ts`: usa un `id` estable y cambia solo lo que difiera de `BASE`; su miniatura se genera sola con el motor real |
| Un color / paleta / formato     | `src/features/poster/catalog/`                                        |
| Una tipografía nueva            | Instala `@fontsource/<fuente>`, impórtala en `shared/fonts/load.ts`, añade sus archivos a `shared/fonts/embed.ts` y una entrada en `poster/catalog/fonts.ts` |
| Una opción de diseño nueva      | Añádela a `PosterSettings` (`poster/types.ts`) y a `poster/defaults.ts`; dibújala en una capa de `poster/components/layers.tsx`; añade el control en una sección de `editor/sections/` |
| Una métrica nueva en la barra   | `STAT_DEFS` en `src/features/poster/stats.ts`                         |
| Una sección nueva en el panel   | Crea `editor/sections/MiSeccion.tsx` y añádela a `SECTIONS` en `editor/Sidebar.tsx` (el orden de la lista es el del panel) |
| Una carrera precargada nueva    | Añade su mapa oficial (Google My Maps, `mid`) a `RACES` en `scripts/build-race-routes.mjs`, ejecuta `npm run build:races` y `npm run build:streets -- <id>`, y añádela a `RACES` en `src/features/races/catalog.ts` |
| Precargar el mapa de una ruta   | Añádela a `PRESETS` en `scripts/build-preset-streets.mjs`, ejecuta `npm run build:streets` y pon su `presetStreetsUrl` en la ruta |

### Próximas features previstas (dónde encajarían)

- **Pagos (Stripe u otro):** `features/checkout/` en el frontend + un backend aparte (funciones serverless o API). Los diseños premium se marcarían en el catálogo (`premium: true` en `Template`) y el pedido enviaría `PosterSettings` + la ruta.
- **Cuentas de usuario / diseños guardados:** `features/auth/` y `features/projects/`, persistiendo `PosterSettings`.
- **Impresión física:** reutilizar `PosterSvg` + `serializeSvg` para generar el archivo de imprenta.
