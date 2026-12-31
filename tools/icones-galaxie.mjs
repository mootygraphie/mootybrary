// Refait l'icône de Galaxie dans toutes ses couleurs, d'après l'écran d'ouverture (boot.css) : le livre, l'anneau fin et la comète.
// Usage : node tools/icones-galaxie.mjs [dossier de sortie, public/ par défaut]   (Playwright requis)
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = new URL('../public/', import.meta.url).pathname, OUT = process.argv[2] ? process.argv[2].replace(/\/?$/, '/') : ROOT, TETE = +(process.env.TETE || 52);
const css = await readFile(ROOT + 'boot.css', 'utf8'), hues = { rose: css.match(/#boot\{--p:(#\w+)/)[1] };
for (const [, k, c] of css.matchAll(/#boot\[data-c=([\w-]+)\]\{--p:(#\w+)\}/g)) hues[k] = c;

// Mélanges de couleurs en oklab, comme color-mix dans la feuille de style
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));
const lab = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const hex = ([L, a, b]) => { const [l, m, s] = [L + .3963377774 * a + .2158037573 * b, L - .1055613458 * a - .0638541728 * b, L - .0894841775 * a - 1.291485548 * b].map(v => v ** 3); return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(v).toString(16).padStart(2, '0')).join(''); };
const mix = (a, b, t) => { const A = lab(a), B = lab(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };

const rad = d => d * Math.PI / 180, f = v => +v.toFixed(2), pt = d => `${f(32 + 27 * Math.cos(rad(d)))} ${f(36 + 8.5 * Math.sin(rad(d)))}`, arc = (a, b) => `M${pt(a)}A27 8.5 0 0 1 ${pt(b)}`;
const STAR = 'M35.5 16c1 5.6 2.8 7.3 8.2 8.3-5.4 1-7.2 2.8-8.2 8.3-1-5.5-2.8-7.3-8.2-8.3 5.4-1 7.2-2.7 8.2-8.3z';
function icone(p) {
  const near = mix(p, '#7046c9', .08), mid = mix(p, '#7046c9', .38), far = mix(p, '#3f2299', .7), pale = mix(p, '#ffffff', .55), PAS = 4;
  // L'anneau par petits arcs : clair devant, sombre derrière, puis la traînée qui blanchit jusqu'à la tête
  const teinte = d => { const y = Math.sin(rad(d)), base = y > 0 ? mix(mid, near, y) : mix(mid, far, -y), k = 1 - ((TETE - d) % 360 + 360) % 360 / 235; return k <= 0 ? base : k < .6 ? mix(base, pale, k / .6) : mix(pale, '#ffffff', (k - .6) / .4); };
  const arcs = (a, b) => { let o = ''; for (let d = a; d < b; d += PAS) o += `<path d="${arc(d === a ? a - 1 : d, Math.min(b + 1, d + PAS + 1.2))}" stroke="${teinte(d + PAS / 2)}"/>`; return o; };
  const x = f(32 + 27 * Math.cos(rad(TETE))), y = f(36 + 8.5 * Math.sin(rad(TETE))), g = 'transform="rotate(-18 32 36)" fill="none"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="va" x2="1" y2="1"><stop stop-color="#8f63f2"/><stop offset=".55" stop-color="#5227b4"/><stop offset="1" stop-color="#22105e"/></linearGradient><radialGradient id="vb"><stop stop-color="${p}" stop-opacity=".95"/><stop offset="1" stop-color="${p}" stop-opacity="0"/></radialGradient><radialGradient id="vc"><stop stop-color="#e9dcff" stop-opacity=".8"/><stop offset="1" stop-color="#e9dcff" stop-opacity="0"/></radialGradient><radialGradient id="re"><stop stop-color="#1c0757" stop-opacity=".6"/><stop offset="1" stop-color="#1c0757" stop-opacity="0"/></radialGradient><linearGradient id="rc" x2="0" y2="1"><stop stop-color="#4c259f"/><stop offset="1" stop-color="#2d1270"/></linearGradient><linearGradient id="rd" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cfc0ea"/></linearGradient><linearGradient id="gd" x2="1" y2="1"><stop stop-color="#c9aefc"/><stop offset=".5" stop-color="#9468ec"/><stop offset="1" stop-color="#6234c8"/></linearGradient><radialGradient id="ha"><stop stop-color="#fff"/><stop offset=".12" stop-color="${mix(p, '#ffffff', .62)}"/><stop offset=".34" stop-color="${p}" stop-opacity=".6"/><stop offset=".64" stop-color="${p}" stop-opacity=".18"/><stop offset="1" stop-color="${p}" stop-opacity="0"/></radialGradient></defs>
<rect width="64" height="64" fill="url(#va)"/><circle cx="6" cy="62" r="38" fill="url(#vb)"/><circle cx="52" cy="6" r="34" fill="url(#vc)"/>
<g transform="translate(32 32) scale(.86) translate(-32 -32.5)"><ellipse cx="33" cy="55" rx="20" ry="4.6" fill="url(#re)"/>
<g ${g}><path d="${arc(180, 360)}" stroke="#1c0757" stroke-opacity=".3" stroke-width="4.6"/><g stroke-width="3.7">${arcs(180, 360)}</g></g>
<g transform="rotate(8 32 32)"><path d="M23 11h22a4 4 0 0 1 4 4v33a4 4 0 0 1-4 4H23a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6z" fill="url(#rc)"/><path d="M22 43.5h25.5V50H22a3.25 3.25 0 0 1 0-6.5z" fill="url(#rd)"/><path d="M22 46h25.5M22 48h25.5" stroke="#b7a3da" stroke-width=".6"/><path d="M22 8h22a4 4 0 0 1 4 4v31.5H22c-3 0-5 1-6 3V14a6 6 0 0 1 6-6z" fill="url(#gd)"/><path d="M22 8.7h22a3.3 3.3 0 0 1 3.3 3.3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/><path d="M22.3 9v34" stroke="#2d1270" stroke-opacity=".28" stroke-width="1.5"/><path d="M23.6 9v34" stroke="#fff" stroke-opacity=".28"/><path d="${STAR}" transform="translate(.5 1.2)" fill="#2d1270" opacity=".4"/><path d="${STAR}" fill="url(#rd)"/></g>
<g ${g}><path d="${arc(0, 180)}" transform="translate(0 1.4)" stroke="#2d1270" stroke-opacity=".28" stroke-width="4"/><path d="${arc(0, 180)}" stroke="#1c0757" stroke-opacity=".3" stroke-width="4.6"/><g stroke-width="3.7">${arcs(0, 180)}</g>
<g transform="translate(${x} ${y})"><circle r="12" fill="url(#ha)"/><path transform="rotate(18)" d="M0-10.5.95-.95 10.5 0 .95.95 0 10.5-.95.95-10.5 0-.95-.95z" fill="#fff"/></g></g></g></svg>`;
}

await mkdir(OUT + 'icons', { recursive: true });
const b = await chromium.launch(), page = await b.newPage(), png = async (s, n, file) => { await page.setViewportSize({ width: n, height: n }); await page.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`); await page.screenshot({ path: OUT + file }); };
for (const [k, p] of Object.entries(hues)) {
  const s = icone(p); await writeFile(`${OUT}icons/givre-${k}.svg`, s); await png(s, 180, `icons/givre-${k}-180.png`);
  if (k === 'rose') { await writeFile(OUT + 'icon.svg', s); await png(s, 180, 'icon-180.png'); await png(s, 512, 'icon-512.png'); }
}
await b.close(); console.log(Object.keys(hues).length + ' couleurs');
