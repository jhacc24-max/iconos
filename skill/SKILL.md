---
name: "iconos"
description: "Úsala siempre, sin que te lo pidan, al crear o cambiar una app, web, landing, PWA, app Android o Windows, pantalla, menú o botón con íconos, y al hacer el ícono de la app (Android, Windows, favicon, PWA): tipo, librería, set fijo, modo oscuro y animación."
---

# Íconos de apps y páginas

Responde en español, en palabras simples. Esta skill es corta a propósito: no leas archivos grandes.

## 1. Primero, lo que ya está elegido (casi sin tokens)
1. Busca `docs-base/09-ICONOS.md` en el proyecto. Si su §7 tiene set, **úsalo tal cual**: misma librería, mismo tipo, mismos nombres. No vuelvas a elegir ni abras el selector.
2. Si falta un ícono, toma el de **la misma librería y estilo** (busca su nombre en la web de la librería o en Iconify `prefijo:nombre`) y agrégalo a la tabla del §7 con fecha.
3. Si no hay 09-ICONOS (proyecto viejo o página suelta), copia la plantilla de `docs-base/09-ICONOS.md` del kit (skill iniciar-proyecto) y pasa al punto 2.

## 1b. Hacer los archivos sin gastar tokens
No escribas trazos SVG, VectorDrawables ni XAML a mano: los hace el script del repo público `jhacc24-max/iconos`.
- Una vez por sesión: si no existe `~/.claude/iconos`, `git clone --depth 1 https://github.com/jhacc24-max/iconos ~/.claude/iconos`; si existe, `git -C ~/.claude/iconos pull --ff-only -q`. Los comandos de abajo corren dentro de esa carpeta (`cd ~/.claude/iconos`). Si no hay internet ni copia, sigue con el punto 1 y avisa que faltó el script.
- Buscar el id de un concepto: `grep -i "carrito" indice.md` (o `node iconos.mjs --buscar carrito`). Nunca leas `iconos-datos.json` ni `selector/selector-iconos.html`.
- Generar: `node iconos.mjs --estilo <estilo del §7> --conceptos home,cart,... --salida <ruta del proyecto>/assets/iconos` (opcional `--trazo 1.75`). Sale web (SVG + `Iconos.tsx`), Android (`res/drawable/ic_*.xml` con tint del tema) y Windows (XAML con ThemeResource): claro y oscuro solos.
- Lee solo la última línea que imprime ("Listo: … · faltan …"). Si falta alguno en ese estilo, usa el mismo concepto de otro estilo de la misma librería o avisa.
- Tipos de color (Plano, 3D, Miniatura 3D, Ilustrado, Animado): se bajan como imagen desde el selector o con su nombre del índice; no se dibujan.

## 2. Elegir (solo la primera vez)
- **Nunca leas `selector-iconos.html`** (pesa más de 5 MB). Dale al usuario el enlace para abrirlo en el navegador: el artefacto "Selector de íconos · v2" o el archivo `selector/selector-iconos.html` del repo iconos.
- Da **3 propuestas** para que elija, igual que con los colores: un solo artefacto con las 3 lado a lado sobre una pantalla real de la app (barra de navegación, botones y contenido), en claro y oscuro, con la recomendada marcada según el rubro (tabla §4 de 09-ICONOS) y su motivo en una línea. Arma las 3 con `iconos.mjs` y nombres del índice, sin dibujar. Él pega en el §7 lo que copia con "Lista para 09-ICONOS". Lo elegido no se vuelve a preguntar.
- Los 14 tipos (§2 de 09-ICONOS): 1 Lineal, 2 Sólido, 3 Duotono, 4 Plano a color (plano, sombra larga, cartón), 5 3D (volumen, isométrico), 6 Degradado (suave, brillante), 7 Arcilla, 8 Miniatura 3D, 9 Ilustrado (Streamline Plump, CC BY 4.0), 10 Sticker, 11 Neón (sin letrero), 12 Animado (Noto Animated, Lottie), 13 Línea luminosa, 14 3D con vida.
- Regla del usuario: un ícono se ve solo, sin placa, forma ni degradado detrás (solo el menú puede llevar fondo).
- Un tipo de contenido por app. Barra de navegación, botones chicos y campos: también van en las 3 propuestas, siempre a color (Lineal a color, Duotono o Plano a color, con el activo en Relleno de la misma librería); nunca de un solo color gris o negro.

## 3. Reglas que no se saltan
1. **Una librería y un estilo por app.** No mezclar.
2. **Modo claro y oscuro siempre.** Cada tipo tiene su variante oscura (§2d de 09-ICONOS): línea y relleno con la escala clara (200–300), 3D con sombra negra y borde de luz, Miniatura 3D con una luz suave detrás, Cartón oscurecido (no invertido), sombra larga negra, Arcilla un tono más oscuro, Neón con núcleo casi blanco. El "CSS del tipo" del selector ya la incluye.
3. **Tres plataformas siempre:** web, Android y Windows, aunque parezca que no hace falta.
   - Web/PWA/Tauri/Electron: el paquete React de la librería (botón "Código React").
   - Android nativo (Compose): un VectorDrawable por ícono, sin librerías (botón "Android"). Imágenes de color (3D, Miniatura 3D) con `Image`, nunca con `Icon`.
   - Windows nativo (WinUI 3): `Path` en XAML con `ThemeResource` (botón "Windows").
4. Tamaños: 16 junto a texto, 20 listas, 24 estándar, 28–32 accesos. Área táctil mínima 44 × 44. Ícono sin texto lleva `aria-label` / `contentDescription` / `AutomationProperties.Name`.
5. Color solo por roles de la paleta (08-PALETAS), nunca hex suelto. Contraste AA (Neón y Línea luminosa: compensar con tamaño).
6. Animación: la del §6 ("Automática" asigna por ícono), máximo 1 s, nunca en bucle, apagada con "reducir movimiento". Se dispara al tocar; en escritorio también al pasar el mouse si el §7 lo dice.
7. Importar cada ícono por nombre para no cargar la librería entera.
8. Licencias: todas libres para uso comercial; **Solar y Noto Animated (tipo 12) son CC BY 4.0**: poner el crédito (Créditos o Acerca de). Los stickers y emoji de Telegram no se pueden usar: el tipo 12 da ese efecto con un set abierto.
9. Animado (tipo 12): guardar los .json de Lottie dentro del proyecto (no llamarlos en vivo), usar pocos por pantalla y dejarlos quietos con "reducir movimiento". Web `lottie-react`, móvil `lottie-react-native`, Android `lottie-compose`, Windows PWA/Tauri con `lottie-web`.

## 4. Ícono de la app (también siempre)
Si el proyecto no tiene ícono de app, pide al usuario armarlo en la sección "3 · Ícono de la app" del selector y descargar el paquete .zip. Si ya lo tiene, revisa que estén todas las piezas:
- **Android:** adaptable 108 dp (fondo + dibujo + capa **monocroma** para Android 13), dibujo dentro de la zona segura de 66 dp; `mipmap-anydpi-v26/ic_launcher.xml`; clásico y redondo 48 dp (mdpi→xxxhdpi); Play Store 512.
- **Windows:** `app.ico` (16, 24, 32, 48, 64, 256) y logos MSIX 44, 71, 150, 310, 310×150, 50 (×1 y ×2). Tauri: `src-tauri/icons/`.
- **Web y PWA:** `favicon.ico` (16, 32, 48) + `favicon.svg`, `apple-touch-icon` 180 sin transparencia, `icon-192/512` (any) y `maskable-192/512` con el dibujo dentro del 80 % central, `theme-color` para claro y oscuro.
- Alternativas por línea de comandos desde un PNG de 1024 px: `npx @capacitor/assets generate`, `npx tauri icon`, `npx @vite-pwa/assets-generator`.

## 5. Íconos nuevos de Miniatura 3D
Si el tipo es Miniatura 3D y falta un objeto: agrégalo al generador (`miniatura-3d/generador/modelos.js` del repo iconos, receta §2c de 09-ICONOS: mate, luz arriba a la izquierda, un solo acento) y renderízalo. Mientras no exista, el selector muestra Fluent 3D con la marca "3D".

## 6. Antes de terminar
Revisa rápido: misma librería en todo, variante oscura puesta, `aria-label`, código en las tres plataformas, ícono de app completo. Si cambiaste el set, actualiza el §7 y su fecha.
