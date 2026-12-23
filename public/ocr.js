// Lecture d'une page de livre sur l'appareil (Tesseract) : la photo n'est envoyée nulle part.
/** Photo -> image grise, redressée en lumière (les ombres gênent la lecture) */
async function prepare(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1500 / img.width, 3000 / img.height), w = Math.round(img.width * k), h = Math.round(img.height * k);
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); img.close?.();
  const d = x.getImageData(0, 0, w, h), p = d.data, g = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
  for (let i = 0; i < g.length; i++) g[i] = p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11;
  for (let y = 0; y < h; y++) { let s = 0; for (let i = 0; i < w; i++) { s += g[y * w + i]; I[(y + 1) * (w + 1) + i + 1] = I[y * (w + 1) + i + 1] + s; } }
  const r = Math.max(12, Math.round(w / 28));
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const a = Math.max(0, i - r), b = Math.min(w, i + r + 1), c = Math.max(0, y - r), e = Math.min(h, y + r + 1), W = w + 1;
    const m = (I[e * W + b] - I[c * W + b] - I[e * W + a] + I[c * W + a]) / ((b - a) * (e - c)), v = Math.max(0, Math.min(255, (g[y * w + i] / m - .55) * 640)), o = (y * w + i) * 4;
    p[o] = p[o + 1] = p[o + 2] = v;
  }
  x.putImageData(d, 0, 0); return cv;
}

let engine = null, tell = () => {};
/** onStep(0..1) suit le chargement puis la lecture */
export async function read(file, onStep, mode = '3') {
  tell = onStep;
  const base = new URL('ocr/', document.baseURI).href, cv = await prepare(file);
  engine ??= import('./ocr/tesseract.esm.min.js').then(m => (m.createWorker ?? m.default.createWorker)('fra', 1, { workerPath: base + 'worker.min.js', corePath: base + 'tesseract-core-simd-lstm.wasm.js', langPath: base.replace(/\/$/, ''), workerBlobURL: false,
    logger: m => tell(m.status === 'recognizing text' ? .3 + m.progress * .7 : Math.min(.28, .1 + m.progress * .15)) })).then(async w => { await w.setParameters({ tessedit_pageseg_mode: '3', preserve_interword_spaces: '1' }); return w; });
  try { const w = await engine; await w.setParameters({ tessedit_pageseg_mode: mode }); const { data } = await w.recognize(cv); return data.text; }
  catch (e) { engine = null; throw e; }
}

/** Texte brut -> phrases à cocher, césures recollées */
export const phrases = t => t.replace(/(\p{L})[-\u00ad]\s*\n\s*(\p{Ll})/gu, '$1$2').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…»])\s+(?=[\p{Lu}«—-])/u).map(s => s.trim()).filter(s => (s.match(/\p{L}/gu) || []).length > 3);

/** Texte d'une couverture : lettres claires ou sombres, éparpillées */
export async function readCover(c, onStep) {
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.filter = 'invert(1)'; x.drawImage(c, 0, 0);
  if (x.filter !== 'invert(1)') { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, n.width, n.height); }
  return await read(c, p => onStep(p / 2), '11') + '\n' + await read(n, p => onStep(.5 + p / 2), '11');
}
