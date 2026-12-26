// Thèmes complets, par genre littéraire. Chacun a son habillage (themes/<clé>.css), son décor, son icône, quatre jeux de couleurs, ses titres de niveau et trois symboles de série.
// Le thème « Espace » est celui de style.css : il n'a pas d'entrée ici. meta.g : thème choisi ; meta.gs[g] = { c couleurs, t accent gagné au quiz, s symbole de série }.
export const THEMES = {
  fantasy: { n: 'Le Royaume', d: 'Fantasy et médiéval', pal: [['foret', 'Forêt', '#2f6b4f', '#e8b23a'], ['royal', 'Royal', '#2f4f96', '#efb93f'], ['dragon', 'Dragon', '#8e2f2f', '#f0a83c'], ['brume', 'Brume', '#4d5f86', '#8fdcbd']],
    rangs: ['Veilleur du pont-levis', 'Copiste au scriptorium', 'Éclaireur des bois', 'Héraut des chroniques', 'Chevalier des pages', 'Gardien des sceaux', 'Maître des grimoires', 'Mage des récits', 'Légende du royaume'] }
};
/** Réglages du thème choisi, ou null pour l'espace */
export function theme(meta) {
  const k = Object.hasOwn(THEMES, meta.g || '') ? meta.g : null; if (!k) return null; const T = THEMES[k], o = meta.gs?.[k] || {}, p = T.pal.find(x => x[0] === o.c) || T.pal[0];
  return { k, ...T, c: p[0], p: p[3], t: o.t || '', s: o.s || SYM[k][0][0] };
}
export const icone = (k, c = THEMES[k].pal[0][0]) => `icons/${k}-${c}.svg`;
/** Étape du symbole selon la série : 1, 3, 7, 14 puis 30 jours, comme les coffres */
export const PALIERS = [1, 3, 7, 14, 30];
export const etape = n => Math.max(0, PALIERS.filter(j => j <= n).length - 1);
export const symboles = k => SYM[k];
export const symbole = (k, id, n = 4) => (SYM[k].find(s => s[0] === id) || SYM[k][0])[2](n);

/* ===== Symboles de série ===== 64 × 64, aux couleurs du thème */
const SYM = {}; let SU = 0;
const gr = (id, st, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${st.map(([o, c]) => `<stop offset="${o}" style="stop-color:${c}"/>`).join('')}</linearGradient>`;
const mix = (a, b, n) => `color-mix(in oklab,${a},${b} ${n}%)`, p = 'var(--p)', k = 'var(--t4, #1c0f2e)', w = '#fff';
/** Matières : m métal, b bois ou nuit, f feu, i cœur du feu, c cire, h halo */
const svg = f => (n = 4) => { const u = 'sy' + ++SU, q = id => `url(#${u}${id})`; return `<svg class="com sy" viewBox="0 0 64 64" aria-hidden="true"><defs>${gr(u + 'm', [[0, mix(p, w, 72)], [.45, p], [1, mix(p, k, 48)]], 1, 1)}${gr(u + 'b', [[0, mix('var(--ta)', w, 22)], [1, k]], 1, 1)}${gr(u + 'f', [[0, mix(p, w, 30)], [.5, p], [1, mix(p, '#e0402a', 58)]])}${gr(u + 'i', [[0, '#fff'], [1, mix(p, w, 52)]])}${gr(u + 'c', [[0, '#fff'], [1, mix('var(--tz)', 'var(--ta)', 26)]], 1, 0)}<radialGradient id="${u}h"><stop style="stop-color:${p};stop-opacity:.6"/><stop offset="1" style="stop-color:${p};stop-opacity:0"/></radialGradient></defs>${f(q, n)}</svg>`; };
const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, L = (d, s, n = 1.6, x = '') => `<path d="${d}" fill="none" style="stroke:${s}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"${x}/>`, H = (q, x, y, r) => r <= 0 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="${q('h')}"/>`;
const FL = 'M0 0C-13 0-18-10-14-20-11-27-13-31-12-37-6-34-3-29-3-24 3-30 5-38 1-47 14-40 21-26 16-12 13-3 8 0 0 0z', FI = 'M0 0C-9 0-11-8-7-15-5-19-5-22-4-25 0-22 1-18 1-15 4-18 5-21 5-25 10-19 11-11 8-5 6-1 4 0 0 0z';
const fire = (q, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${P(FL, q('f'))}${P(FI, q('i'))}</g>`;
const st4 = (x, y, r) => `M${x} ${y - r}Q${x + r * .14} ${y - r * .14} ${x + r} ${y} ${x + r * .14} ${y + r * .14} ${x} ${y + r} ${x - r * .14} ${y + r * .14} ${x - r} ${y} ${x - r * .14} ${y - r * .14} ${x} ${y - r}z`;
const ink = (d, f, n = 2.6) => `<path d="${d}" fill="${f}" style="stroke:var(--k)" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"/>`, burst = (n, a, b, x = 32, y = 32) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const t = i / n * Math.PI - 1.4, r = i % 2 ? b : a * (i % 4 ? 1 : .86); return `${(x + Math.cos(t) * r).toFixed(1)} ${(y + Math.sin(t) * r).toFixed(1)}`; }).join('L') + 'z';
const T = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`, at = (n, ...l) => l[n], If = (c, s) => c ? s : '', C = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${x2}/>`;
/** Rayons du dernier palier, et étincelles */
const rays = (q, x, y, a, b, k = 16, t0 = 0, t1 = 360) => Array.from({ length: k }, (_, i) => { const t = (t0 + (t1 - t0) * i / (t1 - t0 === 360 ? k : k - 1)) * Math.PI / 180, e = i % 2 ? b - 3 : b; return `<path d="M${(x + Math.cos(t) * a).toFixed(1)} ${(y + Math.sin(t) * a).toFixed(1)}L${(x + Math.cos(t) * e).toFixed(1)} ${(y + Math.sin(t) * e).toFixed(1)}" fill="none" style="stroke:${p}" stroke-width="${i % 2 ? 1 : 1.7}" stroke-linecap="round" opacity=".9"/>`; }).join('');
const spark = (q, ...l) => P(l.map(([x, y, r]) => st4(x, y, r)).join(''), q('i'));
const wing = (q, x, y, k) => [-1, 1].map(s => `<g transform="translate(${x} ${y}) scale(${s * k} ${k})">${P('M4 6Q8-14 28-20q-3 6 0 11-7-1-9 5-6-2-7 5-5-1-8 5z', q('m'))}${L('M5 5Q12-10 28-20M8 0q7-6 20-9M8 3q5-3 11-7', mix(p, k > 0 ? 'var(--t4)' : p, 45), .8)}</g>`).join('');
SYM.fantasy = [
  ['souffle', 'Souffle de dragon', svg((q, n) => { const egg = (cr, y = 60, s = 1) => T(32, y, s, P('M0 0C-14 0-19-10-17-20-15-33-7-42 0-42S15-33 17-20C19-10 14 0 0 0z', q('m')) + L('M-15-26q4 5 8 0 3.500 5 7 0 3.500 5 7 0 4 5 8 0M-17-16q4 5 8.500 0 4 5 8.500 0 4 5 8.500 0 4 5 8.500 0M-13-6q3 4 6.500 0 3 4 6.500 0 3 4 6.500 0', mix(p, k, 55), 1) + P('M-11-20Q-10-34-2-38-6-28-6-18z', '#fff', ' opacity=".5"') + cr);
    return H(q, 32, 36, at(n, 0, 20, 26, 30, 32)) + If(n === 4, wing(q, 32, 34, 1.06)) + at(n, () => egg(''), () => fire(q, 32, 34, .52) + egg(L('M-15-30l6 5 4-6 5 6 5-6 4 6 6-5', k, 2.2)), () => fire(q, 32, 52, .92) + T(32, 60, 1, P('M0 0C-14 0-19-10-17-20l6 5 5-6 6 6 6-6 5 6 6-5C19-10 14 0 0 0z', q('m')) + L('M-15-8q4 4 7.500 0 4 4 7.500 0 4 4 7.500 0 4 4 7.500 0', mix(p, k, 55), 1)), () => fire(q, 32, 60, 1.14) + spark(q, [11, 24, 4], [53, 30, 5]), () => fire(q, 32, 60, 1.2) + spark(q, [32, 45, 6]))(); })],
  ['epee', 'Épée ardente', svg((q, n) => H(q, 32, 26, at(n, 0, 18, 24, 28, 32)) + If(n === 4, rays(q, 32, 26, 25, 32, 13, 180, 360)) + If(n > 1, T(32, 45, at(n, 0, 0, .66, .98, 1.02), P(FL, q('f')))) + P('M32 3l4 7v36h-8V10z', q('i')) + P('M32 3l4 7v36h-4z', mix(p, k, 30), ' style="opacity:.32"') + If(n === 1, L('M32 9v32', p, 2)) + (n ? P('M18 42q14-5 28 0l2 5q-16-4-32 0z', q('m')) + P('M29.500 46h5v10h-5z', q('b')) + C(32, 58.500, 3.600, q('m')) + If(n > 2, C(32, 44, 2.600, '#fff')) : '') + If(!n, P('M8 62q2-20 16-22 6-4 14 0 16 2 18 22z', q('b')) + P('M24 40q6-4 14 0-3 5-7 5t-7-5z', '#fff', ' opacity=".3"')))],
  ['cristal', 'Cristal de mage', svg((q, n) => { const s = at(n, .5, .68, .86, 1, 1); return H(q, 32, 28, at(n, 0, 16, 23, 28, 32)) + If(n === 4, rays(q, 32, 24, 24, 31, 15, 165, 375)) + T(32, 48, s, P('M0-45l12 15L0 0-12-30z', n ? q('f') : q('b')) + P('M0-45l4 16L0 0-4-29z', n ? q('i') : p, n ? '' : ' opacity=".5"') + P('M-12-30l8 1 4-16z', '#fff', ' opacity=".45"')) + If(n > 2, T(13, 36, .3, P('M0-45l12 15L0 0-12-30z', q('f')), -14) + T(51, 36, .3, P('M0-45l12 15L0 0-12-30z', q('f')), 14)) + P(n > 1 ? 'M17 34q-2 12 8 17v4h14v-4q10-5 8-17 5 14-3 21l2 6H18l2-6q-8-7-3-21z' : 'M23 47q2 5 9 5t9-5l1 8 4 6H18l4-6z', q('b')) + L('M20 57h24', p, 1.4) + If(n > 2, spark(q, [53, 11, 5], [11, 14, 4])); })]];
