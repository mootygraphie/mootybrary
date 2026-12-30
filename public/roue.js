// La roue du quiz du jour : cinq parts à gagner, une par question, aux cinq couleurs d'accent offertes.
// L'habillage suit le thème par variables : --w1 à --w3 (cercle), --wi (fond), --wo (part vide), --wt (trait de la part en cours).
const TEINTES = [['#f58abb', '#d45793'], ['#f5bd41', '#cf8f13'], ['#5fe0c3', '#28ab90'], ['#ff8a66', '#d95a34'], ['#c6ec3f', '#8fb512']];
const T = Math.PI * 2 / 5, pol = (r, a) => [80 + r * Math.cos(a), 80 + r * Math.sin(a)].map(v => +v.toFixed(2)), mid = i => -Math.PI / 2 + (i + .5) * T;
/** Une part de rayon r, à « gap » de ses voisines */
const part = (i, r = 57, gap = 3.2) => { const m = mid(i), a = m - T / 2, d = Math.asin(gap / r); return `M${pol(gap / Math.sin(T / 2), m)}L${pol(r, a + d)}A${r} ${r} 0 0 1 ${pol(r, a + T - d)}z`; };
const SHAPES = [0, 1, 2, 3, 4].map(i => ({ d: part(i), in: part(i, 48, 8), c: pol(34, mid(i)), x: Math.cos(mid(i)) * 22, y: Math.sin(mid(i)) * 22 }));
/** log : 'ok' ou 'ko' par question déjà jouée ; cur : numéro de la question en cours, -1 sinon */
export function roue(log = [], cur = -1) {
  const n = log.filter(x => x === 'ok').length;
  return `<svg class="roue" viewBox="0 0 160 160" role="img" aria-label="${n} part${n > 1 ? 's' : ''} sur 5"><defs><linearGradient id="ro" x2="1" y2="1"><stop style="stop-color:var(--w1)"/><stop offset=".5" style="stop-color:var(--w2)"/><stop offset="1" style="stop-color:var(--w3)"/></linearGradient>${TEINTES.map(([a, b], i) => `<linearGradient id="ro${i}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs><circle class="rb" cx="80" cy="80" r="77" fill="url(#ro)"/><circle cx="80" cy="80" r="76" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><circle class="ri" cx="80" cy="80" r="62"/>${SHAPES.map((s, i) => {
    const [a, b] = TEINTES[i], e = log[i], on = i === cur && !e;
    if (e === 'ok') return `<g class="rp" style="--i:${i};--x:${s.x.toFixed(1)}px;--y:${s.y.toFixed(1)}px" stroke-width="3" stroke-linejoin="round"><path d="${s.d}" fill="${b}" stroke="${b}" transform="translate(0 2)"/><path d="${s.d}" fill="url(#ro${i})" stroke="${a}"/><path d="${s.in}" fill="#fff" opacity=".2"/></g>`;
    return `<path class="rv${on ? ' cur' : ''}" d="${s.d}"/>${e === 'ko' ? `<path class="rx" transform="translate(${s.c})" d="m-6-6 12 12M6-6-6 6"/>` : `<circle cx="${s.c[0]}" cy="${s.c[1]}" r="${on ? 6 : 4.5}" fill="${a}" opacity="${on ? 1 : .8}"/>`}`;
  }).join('')}</svg>`;
}
/** « Tes 5 questions t'attendent » : le nombre qui reste, en grand */
export const reste = n => n > 1 ? `<strong class="dtx"><span>Tes <b>${n}</b></span> questions<br>t'attendent</strong>` : `<strong class="dtx"><span>Plus que <b>1</b></span> question<br>à jouer</strong>`;
