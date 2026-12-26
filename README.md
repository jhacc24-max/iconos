# iconos

Herramientas de íconos para las apps y páginas de jhacc24-max: web, Android y Windows, en modo claro y oscuro. La skill **iconos** las usa sola; Claude no dibuja trazos a mano ni lee archivos grandes.

## Qué hay

| Archivo | Para qué |
|---|---|
| `iconos.mjs` | Genera los íconos de una app de una vez: SVG y `Iconos.tsx` (web, PWA, Tauri, Electron), VectorDrawable (Android, Compose) y XAML (Windows, WinUI 3). Solo usa Node, sin internet. |
| `iconos-datos.json` | Los dibujos: 145 conceptos en 28 estilos de 11 librerías. Lo lee el script; no abrirlo con Claude. |
| `indice.md` | Lista chica de los 145 conceptos con su nombre en cada librería, para buscar con `grep`. |
| `skill/SKILL.md` | Copia de la skill iconos, con las reglas de uso. |
| `selector/selector-iconos.html` | El selector visual (14 tipos, modo oscuro, ícono de la app, animaciones). Se abre en el navegador; pesa 9 MB. |
| `miniatura-3d/` | 147 íconos Miniatura 3D en webp de 512 px y su generador (three.js). |

## Uso

```bash
git clone --depth 1 https://github.com/jhacc24-max/iconos ~/.claude/iconos
cd ~/.claude/iconos
node iconos.mjs --buscar carrito
node iconos.mjs --estilos
node iconos.mjs --estilo lucide --conceptos home,cart,heart --salida ../mi-app/assets/iconos
```

Opcional: `--trazo 1.75` cambia el grosor de línea en las librerías que lo permiten.

## Licencias y créditos

El código propio de este repo (`iconos.mjs`, el selector y el generador de Miniatura 3D) es **MIT** (ver `LICENSE`). Los dibujos de cada librería conservan su licencia propia; todas se pueden usar en apps comerciales.

- **MIT:** Lucide (ISC), Tabler, Phosphor, Heroicons, Iconoir, Remix, Bootstrap Icons, Fluent UI System Icons y Fluent Emoji (Microsoft), Hugeicons (versión gratis), lottie-web.
- **Apache 2.0:** Material Symbols (Google).
- **CC BY 4.0, piden crédito** (ponerlo en "Créditos" o "Acerca de" de la app):
  - Solar Icon Set, por 480 Design.
  - Noto Animated Emoji (tipo Animado), por Google.
  - Streamline Plump Color (tipo Ilustrado), por Streamline (streamlinehq.com).
- Los Miniatura 3D son modelos propios hechos con three.js (MIT).
