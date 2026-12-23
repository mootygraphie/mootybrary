// Fonctions pures, testées dans tests/lib.test.mjs
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
export function isbn13(raw) {
  const s = String(raw ?? '').toUpperCase().replace(/[^0-9X]/g, '');
  const key = d => (10 - [...d].reduce((n, c, i) => n + c * (i % 2 ? 3 : 1), 0) % 10) % 10;
  if (/^97[89]\d{10}$/.test(s)) return key(s.slice(0, 12)) === +s[12] ? s : null;
  if (/^\d{9}[\dX]$/.test(s)) {
    if ([...s].reduce((n, c, i) => n + (c === 'X' ? 10 : +c) * (10 - i), 0) % 11) return null;
    const d = '978' + s.slice(0, 9); return d + key(d);
  }
  return null;
}
export const same = (x, y) => (x.isbn && x.isbn === y.isbn) || (norm(x.t) === norm(y.t) && norm(x.a) === norm(y.a));
// Lien Cultura : le lien exact s'il a été collé, sinon une recherche (ISBN de préférence).
export function cultura(b) {
  if (isCultura(b.cultura)) return b.cultura;
  return 'https://www.cultura.com/search/results?search_query=' + encodeURIComponent(b.isbn || `${b.t} ${b.a}`);
}
export function isCultura(u) { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)cultura\.com$/.test(x.hostname); } catch { return false; } }
export function recommend(books, pool, no = []) {
  const read = books.filter(b => b.st === 'lu' && b.r);
  return pool.filter(c => !no.includes(c.id) && !books.some(b => same(b, c))).map(c => {
    let score = 0, best = null, top = 0;
    for (const b of read) {
      const g = b.g || [], common = (c.g || []).filter(x => g.includes(x)).length;
      const sim = common / Math.max(1, new Set([...g, ...(c.g || [])]).size) + (norm(b.a) === norm(c.a) ? .6 : 0);
      const v = sim * (b.r - 2.5); score += v;
      if (v > top) { top = v; best = b; }
    }
    return { ...c, score: top + score / Math.max(3, Math.sqrt(read.length)), because: best };
  }).filter(c => c.because).sort((x, y) => y.score - x.score);
}
export function duel(win, lose) {
  const a = win.elo || 1000, b = lose.elo || 1000, k = 32 * (1 - 1 / (1 + 10 ** ((b - a) / 400)));
  return [Math.round(a + k), Math.round(b - k)];
}
export function diet(books, now = new Date()) {
  const from = new Date(now); from.setFullYear(from.getFullYear() - 1);
  const read = books.filter(b => b.st === 'lu' && b.date && new Date(b.date + 'T12:00') > from).length, pal = books.filter(b => b.st === 'pal').length;
  return { read, pal, months: read ? Math.ceil(pal / (read / 12)) : null };
}
// EPUB = zip. On lit seulement l'index puis les fichiers utiles.
export async function readEpub(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw Error('zip');
  const files = {}; let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) {
    const nl = v.getUint16(p + 28, true);
    files[dec.decode(u.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const text = async name => {
    const f = files[name]; if (!f) throw Error('epub');
    const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u.subarray(s, s + f.size);
    return f.m ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw);
  };
  const opf = await text((await text('META-INF/container.xml')).match(/full-path="([^"]+)"/)[1]);
  const clean = s => (s || '').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
  const tag = n => clean(opf.match(new RegExp(`<dc:${n}[^>]*>([\\s\\S]*?)</dc:${n}>`))?.[1]);
  const isbn = [...opf.matchAll(/<dc:identifier[^>]*>([\s\S]*?)<\/dc:identifier>/g)].map(m => isbn13(clean(m[1]))).find(Boolean) || null;
  return { t: tag('title'), a: tag('creator'), isbn };
}
// « My Clippings.txt » du Kindle : surlignements, signets et leur position. Interface en français ou en anglais.
const MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' '), MONTHS = 'january february march april may june july august september october november december'.split(' ');
export function clippings(txt) {
  const out = new Map();
  for (const part of txt.replace(/\uFEFF/g, '').split(/^={6,}\s*$/m)) {
    const l = part.trim().split(/\r?\n/); if (l.length < 2) continue;
    const m = l[0].match(/^(.*?)\s*\(([^()]*)\)\s*$/), t = (m ? m[1] : l[0]).trim(); let a = (m?.[2] || 'Auteur inconnu').split(';')[0].trim();
    if (/^[^,]+,[^,]+$/.test(a)) a = a.split(',').reverse().map(s => s.trim()).join(' ');
    const k = norm(t + ' ' + a), o = out.get(k) || { t, a, quotes: [], page: 0, date: '' }, info = l[1].toLowerCase(), body = l.slice(2).join(' ').trim();
    o.page = Math.max(o.page, +(info.match(/page (\d+)/)?.[1] || 0));
    const y = info.match(/\b(20\d\d)\b/)?.[1], w = info.split(/[^\p{L}\d]+/u), mi = w.findIndex(x => MOIS.includes(x) || MONTHS.includes(x));
    if (y && mi > 0) { const mo = Math.max(MOIS.indexOf(w[mi]), MONTHS.indexOf(w[mi])) + 1, d = [w[mi - 1], w[mi + 1]].find(x => /^\d{1,2}(er)?$/.test(x)); if (d) { const s = `${y}-${String(mo).padStart(2, '0')}-${String(parseInt(d)).padStart(2, '0')}`; if (s > o.date) o.date = s; } }
    if (body && !/signet|bookmark/.test(info) && !o.quotes.includes(body)) o.quotes.push(body);
    out.set(k, o);
  }
  return [...out.values()];
}
