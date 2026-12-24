// Photo d'une couverture : repérage des bords, redressement, nettoyage et comparaison. Tout reste sur l'appareil.
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const px = (c, w = c.width, h = c.height) => { const k = c.width === w && c.height === h && c.getContext ? c : (() => { const n = mk(w, h), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return n; })(); return k.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h); };

export async function load(file) {
  const i = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 2200 / Math.max(i.width, i.height)), c = mk(i.width * k, i.height * k), x = c.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); i.close?.(); return c;
}
/** Quatre coins (0..1) : le fond est modélisé depuis les bords (teinte + dégradé de lumière), ce qui s'en écarte est le livre. */
export function corners(c) {
  const k = 200 / Math.max(c.width, c.height), w = Math.round(c.width * k), h = Math.round(c.height * k), d = px(c, w, h).data, n = w * h, base = i => { const x = (i % w) / w - .5, y = (i / w | 0) / h - .5; return [1, x, y, x * y, x * x, y * y]; };
  const ring = []; for (let i = 0; i < n; i++) { const x = i % w, y = i / w | 0; if (x < w * .05 || y < h * .05 || x > w * .95 || y > h * .95) ring.push(i); }
  let use = ring, dist = null, noise = 4;
  for (let pass = 0; pass < 3; pass++) {
    const K = [0, 1, 2].map(ch => { const A = Array.from({ length: 6 }, () => Array(7).fill(0)); for (const i of use) { const b = base(i); for (let r = 0; r < 6; r++) { for (let q = 0; q < 6; q++) A[r][q] += b[r] * b[q]; A[r][6] += b[r] * d[i * 4 + ch]; } } return solve(A); });
    dist = i => { const b = base(i); let s = 0; for (let ch = 0; ch < 3; ch++) s += (K[ch].reduce((t, v, r) => t + v * b[r], 0) - d[i * 4 + ch]) ** 2; return Math.sqrt(s); };
    const e = ring.map(dist).sort((a, b) => a - b); noise = Math.max(3, e[e.length * .6 | 0]); use = ring.filter(i => dist(i) < noise * 2.5);
  }
  const D = Float32Array.from({ length: n }, (_, i) => dist(i)); let best = null;
  for (const tol of [noise * 1.8, noise * 2.5, noise * 3.5, noise * 5]) {
    const bg = new Uint8Array(n), q = [], add = i => { if (!bg[i] && D[i] < tol) { bg[i] = 1; q.push(i); } };
    for (let x = 0; x < w; x++) { add(x); add(n - 1 - x); } for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
    while (q.length) { const i = q.pop(), x = i % w; if (x) add(i - 1); if (x < w - 1) add(i + 1); if (i >= w) add(i - w); if (i < n - w) add(i + w); }
    // Érosion : on enlève les poussières et les bavures d'un pixel.
    const er = new Uint8Array(n); for (let i = w + 1; i < n - w - 1; i++) er[i] = !(bg[i] || bg[i - 1] || bg[i + 1] || bg[i - w] || bg[i + w]) ? 1 : 0;
    const seen = new Uint8Array(n); let big = [];
    for (let s = 0; s < n; s++) { if (!er[s] || seen[s]) continue; const st = [s], l = []; seen[s] = 1; while (st.length) { const i = st.pop(); l.push(i); for (const j of [i - 1, i + 1, i - w, i + w]) if (er[j] && !seen[j]) { seen[j] = 1; st.push(j); } } if (l.length > big.length) big = l; }
    if (big.length < n * .06) continue;
    const Q = quad(big.map(i => [i % w + .5, (i / w | 0) + .5])); if (!Q) continue;
    const m = [0, 1].map(a => Q.reduce((s, p) => s + p[a], 0) / 4), P = Q.map(p => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]); return [(p[0] + (p[0] - m[0]) / l * 1.4) / w, (p[1] + (p[1] - m[1]) / l * 1.4) / h]; });
    const L = (a, b) => Math.hypot((P[a][0] - P[b][0]) * w, (P[a][1] - P[b][1]) * h), t = L(0, 1), b = L(3, 2), l = L(0, 3), r = L(1, 2), area = surf(P), ratio = (t + b) / (l + r);
    const score = 1 - Math.abs(ratio - .65) * 1.2 - Math.abs(t - b) / (t + b) - Math.abs(l - r) / (l + r) + Math.min(area, .6) * .5;
    if (area > .1 && ratio > .4 && ratio < 1.1 && (!best || score > best.score)) best = { P, score };
  }
  return best && best.score > .55 ? best.P.map(p => p.map(v => Math.max(0, Math.min(1, v)))) : [[.12, .08], [.88, .08], [.88, .92], [.12, .92]];
}
const surf = P => Math.abs(P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y; }, 0)) / 2;
function solve(A) { const n = A.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; const v = A[i][i] || 1e-9; for (let c = i; c <= n; c++) A[i][c] /= v; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } } return A.map(r => r[n]); }
/** Enveloppe convexe, puis suppression des petits côtés en prolongeant leurs voisins, jusqu'à quatre. */
export function quad(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const r = []; for (const p of l) { while (r.length > 1 && X(r.at(-2), r.at(-1), p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
  let H = [...half(pts), ...half([...pts].reverse())]; if (H.length < 4) return null;
  while (H.length > 4) {
    let bi = -1, bc = Infinity, bp; const n = H.length;
    for (let i = 0; i < n; i++) { const a = H[(i + n - 1) % n], b = H[i], c = H[(i + 1) % n], e = H[(i + 2) % n], r = [b[0] - a[0], b[1] - a[1]], s = [c[0] - e[0], c[1] - e[1]], D = r[0] * s[1] - r[1] * s[0]; if (Math.abs(D) < 1e-9) continue; const t = ((e[0] - a[0]) * s[1] - (e[1] - a[1]) * s[0]) / D, u = ((e[0] - a[0]) * r[1] - (e[1] - a[1]) * r[0]) / D; if (t < 1 || u < 1) continue; const p = [a[0] + r[0] * t, a[1] + r[1] * t], cost = surf([b, p, c]); if (cost < bc) { bc = cost; bi = i; bp = p; } }
    if (bi < 0) return null; const nx = (bi + 1) % n; H[bi] = bp; H.splice(nx, 1);
  }
  const s = H.reduce((m, p, i) => p[0] + p[1] < H[m][0] + H[m][1] ? i : m, 0); return [0, 1, 2, 3].map(i => H[(s + i) % 4]);
}
/** Matrice qui envoie le rectangle (0..1) sur les quatre coins */
export function homography([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D;
  return (u, v) => { const k = g * u + h * v + 1; return [((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / k, ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / k]; };
}
/** Couverture à plat, au plus `max` px de large, couleurs ravivées */
export function flatten(c, P, max = 800) {
  const W = c.width, H = c.height, len = (a, b) => Math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H), rw = (len(P[0], P[1]) + len(P[3], P[2])) / 2, rh = (len(P[0], P[3]) + len(P[1], P[2])) / 2;
  const w = Math.round(Math.min(max, Math.max(300, rw))), h = Math.round(w * Math.min(1.9, Math.max(1, rh / rw))), s = px(c).data, o = mk(w, h), x = o.getContext('2d'), out = x.createImageData(w, h), q = out.data, m = homography(P);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const [u, v] = m((i + .5) / w, (y + .5) / h), X = Math.max(0, Math.min(W - 1.001, u * W - .5)), Y = Math.max(0, Math.min(H - 1.001, v * H - .5)), a = X | 0, b = Y | 0, fx = X - a, fy = Y - b, p = (b * W + a) * 4, r = p + W * 4, e = (y * w + i) * 4;
    for (let k = 0; k < 3; k++) q[e + k] = (s[p + k] * (1 - fx) + s[p + 4 + k] * fx) * (1 - fy) + (s[r + k] * (1 - fx) + s[r + 4 + k] * fx) * fy; q[e + 3] = 255;
  }
  // Niveaux : le plus sombre redevient noir, le plus clair blanc, sans forcer.
  for (let k = 0; k < 3; k++) { const H = new Uint32Array(256); for (let i = k; i < q.length; i += 4) H[q[i]]++; const at = f => { let n = 0; for (let i = 0; i < 256; i++) if ((n += H[i]) >= f * w * h) return i; return 255; }; const lo = Math.min(at(.01), 50), hi = Math.max(at(.99), 175), z = 255 / (hi - lo); for (let i = k; i < q.length; i += 4) q[i] = (q[i] - lo) * z; }
  // Netteté légère
  const t = q.slice(), l = w * 4; for (let y = 1; y < h - 1; y++) for (let i = 1; i < w - 1; i++) for (let k = 0; k < 3; k++) { const e = y * l + i * 4 + k; q[e] = t[e] * 2 - (t[e - 4] + t[e + 4] + t[e - l] + t[e + l]) / 4; }
  x.putImageData(out, 0, 0); return o;
}
/** Rogne un filet tout autour : le bord de la table ne doit pas dépasser quand la photo sert de couverture */
export const inset = P => { const m = [0, 1].map(a => P.reduce((s, p) => s + p[a], 0) / 4); return P.map(p => p.map((v, a) => m[a] + (v - m[a]) * .97)); };
/** Empreinte : image minuscule, normalisée par canal */
const N = 20, M = 30;
export function sig(c) { const d = px(c, N, M).data, o = []; for (let k = 0; k < 3; k++) { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); const m = v.reduce((a, b) => a + b) / v.length, s = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) + 6; o.push(v.map(x => (x - m) / s), [m]); } return o; }
/** Ressemblance de -1 à 1, tolère un léger décalage de cadrage */
export function alike(a, b) {
  let best = -1; for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) { let s = 0, n = 0; for (let k = 0; k < 6; k += 2) for (let y = 2; y < M - 2; y++) for (let x = 1; x < N - 1; x++) { s += a[k][y * N + x] * b[k][(y + dy) * N + x + dx]; n++; } best = Math.max(best, s / n); }
  return best - (Math.abs(a[1][0] - a[5][0] - b[1][0] + b[5][0]) / 255) * .5;
}
export const dataCol = c => { const d = px(c, 40, 60).data, B = {}; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], M = Math.max(r, g, b), s = M ? (M - Math.min(r, g, b)) / M : 0, k = [r, g, b].map(v => v >> 5).join(), e = B[k] ??= { n: 0, s: [0, 0, 0] }, f = .25 + s * (M > 50 ? 1 : .3); e.n += f; e.s[0] += r * f; e.s[1] += g * f; e.s[2] += b * f; } const e = Object.values(B).sort((x, y) => y.n - x.n)[0]; return '#' + e.s.map(v => Math.round(v / e.n).toString(16).padStart(2, '0')).join(''); };
export const image = (url, cors) => new Promise((ok, ko) => { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = ko; i.src = url; });
export const jpeg = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', .88));
