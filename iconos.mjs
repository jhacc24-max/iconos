#!/usr/bin/env node
// iconos.mjs · genera los íconos de una app sin que Claude escriba trazos a mano (cero tokens en SVG).
// Uso:
//   node iconos.mjs --buscar carrito            -> muestra id y nombres
//   node iconos.mjs --estilos                   -> lista los estilos (librería + tipo)
//   node iconos.mjs --estilo lucide --conceptos home,cart,heart --salida ./assets/iconos [--trazo 1.75]
// Escribe por cada concepto: web/<id>.svg, android/res/drawable/ic_<id>.xml (VectorDrawable con tint del tema),
// windows/<id>.xaml (Viewbox con ThemeResource: claro y oscuro solos), y además web/Iconos.tsx y LEEME.txt.
// Datos: iconos-datos.json (145 conceptos, 28 estilos de 11 librerías MIT/ISC/Apache/CC BY). No leerlo con Claude.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const D = JSON.parse(readFileSync(join(here, "iconos-datos.json"), "utf8"));
const arg = (k, def) => { const i = process.argv.indexOf("--" + k); return i < 0 ? def : (process.argv[i + 1] ?? true); };
const ST = Object.fromEntries(D.styles.map(s => [s.id, s]));
const CON = Object.fromEntries(D.concepts.map(c => [c.id, c]));
const norm = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

if (arg("estilos")) { for (const s of D.styles) console.log(`${s.id.padEnd(15)} ${s.fam} · ${s.tipo} · ${Object.keys(D.icons[s.id] || {}).length} íconos`); process.exit(0); }
const q = arg("buscar");
if (q) {
  const t = norm(String(q));
  for (const c of D.concepts) if (norm(c.id + " " + c.label + " " + c.cat).includes(t))
    console.log(`${c.id} · ${c.label} (${c.cat}) · lucide:${D.icons.lucide?.[c.id]?.n ?? "-"} · ph:${D.icons["ph-regular"]?.[c.id]?.n ?? "-"}`);
  process.exit(0);
}

const estilo = arg("estilo", "lucide"), sal = arg("salida", "./iconos"), trazo = arg("trazo");
if (!ST[estilo]) { console.error(`Estilo "${estilo}" no existe. Mira --estilos.`); process.exit(1); }
const ids = String(arg("conceptos", "")).split(",").map(s => s.trim()).filter(Boolean);
if (!ids.length) { console.error("Falta --conceptos id1,id2 (usa --buscar para encontrarlos)."); process.exit(1); }

const attrsOf = s => Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
function rootAttrs(d) { let a = d.a; if (trazo && ST[estilo].adj !== false) a = a.replace(/stroke-width="[^"]*"/, "") + ` stroke-width="${trazo}"`; return a; }

// Recorre el SVG con una pila de grupos para heredar fill/stroke/etc. como lo haría el navegador.
function parts(d) {
  const out = [], stack = [attrsOf(rootAttrs(d))];
  const inh = (own, k) => { if (own[k] != null) return own[k]; for (let i = stack.length - 1; i >= 0; i--) if (stack[i][k] != null) return stack[i][k]; return null; };
  const n = (o, k) => parseFloat(o[k] || 0);
  for (const m of d.i.matchAll(/<(\/?)(g|path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)(\/?)>/g)) {
    const [, close, tag, raw, self] = m;
    if (tag === "g") { if (close) stack.pop(); else if (!self) stack.push(attrsOf(raw)); continue; }
    if (close) continue;
    const o = attrsOf(raw); let p = "";
    if (tag === "path") p = o.d;
    else if (tag === "circle" || tag === "ellipse") { const cx = n(o, "cx"), cy = n(o, "cy"), rx = tag === "circle" ? n(o, "r") : n(o, "rx"), ry = tag === "circle" ? rx : n(o, "ry"); p = `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`; }
    else if (tag === "rect") { const x = n(o, "x"), y = n(o, "y"), w = n(o, "width"), h = n(o, "height"); let rx = n(o, "rx") || n(o, "ry"), ry = n(o, "ry") || rx; rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
      p = rx ? `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; }
    else if (tag === "line") p = `M${n(o, "x1")} ${n(o, "y1")}L${n(o, "x2")} ${n(o, "y2")}`;
    else { const pts = (o.points || "").trim().split(/[\s,]+/).map(Number); for (let i = 0; i < pts.length; i += 2) p += (i ? "L" : "M") + pts[i] + " " + pts[i + 1]; if (tag === "polygon") p += "Z"; }
    if (!p) continue;
    const fill = inh(o, "fill"), stroke = inh(o, "stroke");
    out.push({ d: p, fill: fill !== "none", stroke: !!stroke && stroke !== "none", sw: parseFloat(inh(o, "stroke-width") || 1),
      cap: inh(o, "stroke-linecap") || "butt", join: inh(o, "stroke-linejoin") || "miter",
      op: parseFloat(inh(o, "opacity") || o["fill-opacity"] || 1), eo: (inh(o, "fill-rule") || inh(o, "clip-rule")) === "evenodd" });
  }
  const [, , vw, vh] = d.v.split(/\s+/).map(Number);
  return { parts: out, vw, vh };
}

const kname = id => "ic_" + id.replace(/-/g, "_");
const pascal = id => id.split(/[-_]/).map(w => w[0].toUpperCase() + w.slice(1)).join("");
for (const sub of ["web", "android/res/drawable", "windows"]) mkdirSync(join(sal, sub), { recursive: true });
const hechos = [], faltan = [];
let tsx = `// Íconos ${ST[estilo].fam} (${estilo}) · toman el color del texto (currentColor): sirven en modo claro y oscuro.\nimport type { SVGProps } from "react";\ntype P = SVGProps<SVGSVGElement> & { size?: number };\n`;

for (const id of ids) {
  const d = D.icons[estilo]?.[id];
  if (!d) { faltan.push(id); continue; }
  const label = CON[id]?.label ?? id, r = parts(d);
  writeFileSync(join(sal, "web", id + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.v}" ${rootAttrs(d)}>${d.i}</svg>\n`);
  const P = r.parts.map(p => `  <path android:pathData="${p.d}"\n    android:fillColor="${p.fill ? "#FF000000" : "#00000000"}"${p.stroke ? `\n    android:strokeColor="#FF000000" android:strokeWidth="${p.sw}" android:strokeLineCap="${p.cap}" android:strokeLineJoin="${p.join}"` : ""}${p.eo ? ' android:fillType="evenOdd"' : ""}${p.op < 1 ? ` android:fillAlpha="${p.op}" android:strokeAlpha="${p.op}"` : ""}/>`).join("\n");
  writeFileSync(join(sal, "android/res/drawable", kname(id) + ".xml"),
    `<!-- ${label} · ${ST[estilo].fam} · ${d.n} -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android"\n  android:width="24dp" android:height="24dp"\n  android:viewportWidth="${r.vw}" android:viewportHeight="${r.vh}"\n  android:tint="?attr/colorControlNormal">\n${P}\n</vector>\n`);
  const br = "{ThemeResource TextFillColorPrimaryBrush}";
  writeFileSync(join(sal, "windows", id + ".xaml"),
    `<!-- ${label} · ${ST[estilo].fam} -->\n<Viewbox Width="24" Height="24" AutomationProperties.Name="${label}">\n  <Canvas Width="${r.vw}" Height="${r.vh}">\n${r.parts.map(p => `    <Path Data="${p.eo ? "F0 " : "F1 "}${p.d}"${p.fill ? ` Fill="${br}"` : ""}${p.stroke ? ` Stroke="${br}" StrokeThickness="${p.sw}" StrokeStartLineCap="${p.cap === "round" ? "Round" : "Flat"}" StrokeEndLineCap="${p.cap === "round" ? "Round" : "Flat"}" StrokeLineJoin="${p.join === "round" ? "Round" : "Miter"}"` : ""}${p.op < 1 ? ` Opacity="${p.op}"` : ""}/>`).join("\n")}\n  </Canvas>\n</Viewbox>\n`);
  const jsxA = rootAttrs(d).replace(/stroke-(\w+)=/g, (_, k) => "stroke" + k[0].toUpperCase() + k.slice(1) + "=").replace(/fill-rule=/g, "fillRule=").replace(/clip-rule=/g, "clipRule=");
  const jsxI = d.i.replace(/stroke-(\w+)=/g, (_, k) => "stroke" + k[0].toUpperCase() + k.slice(1) + "=").replace(/fill-rule=/g, "fillRule=").replace(/clip-rule=/g, "clipRule=").replace(/fill-opacity=/g, "fillOpacity=");
  tsx += `\n/** ${label} */\nexport const Icono${pascal(id)} = ({ size = 24, ...p }: P) => (\n  <svg width={size} height={size} viewBox="${d.v}" ${jsxA} aria-hidden="true" {...p}>${jsxI}</svg>\n);\n`;
  hechos.push(id);
}
writeFileSync(join(sal, "web", "Iconos.tsx"), tsx);
writeFileSync(join(sal, "LEEME.txt"),
  `Íconos: ${ST[estilo].fam} (${estilo})${trazo ? " · trazo " + trazo : ""} · ${hechos.length} listos${faltan.length ? " · sin esta librería: " + faltan.join(", ") : ""}\n\n` +
  `WEB / PWA / Tauri / Electron: web/*.svg o web/Iconos.tsx (color = currentColor, cambia solo con el tema).\n` +
  `ANDROID (Compose): copia android/res/drawable/ a app/src/main/res/drawable/. Uso: Icon(painterResource(R.drawable.ic_home), "Inicio").\n` +
  `WINDOWS (WinUI 3): pega windows/<id>.xaml donde va el ícono; ThemeResource cambia solo entre claro y oscuro.\n`);
console.log(`Listo: ${hechos.length} íconos en ${sal}${faltan.length ? ` · faltan en ${estilo}: ${faltan.join(", ")} (prueba otro estilo)` : ""}`);
