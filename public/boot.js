// L'écran d'ouverture, avant que l'appli soit prête. Les phrases viennent de la dernière visite, gardées sur l'appareil.
(() => {
  const box = document.getElementById('boot'), say = document.getElementById('say'), KEY = 'mootyphr';
  let from = 0, need = 0, end = null, timer;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { } };
  const close = () => { clearTimeout(timer); if (box.hidden || box.classList.contains('off')) return; box.classList.add('off'); setTimeout(() => { box.hidden = true; box.classList.remove('off'); ico.querySelector('.th')?.remove(); }, 420); };
  /** Pose le thème sur toute la page : { g thème, c couleurs, p accent gagné }. Le socle commun, puis sa feuille de style, ne sont chargés que là. */
  function habille(t) {
    const r = document.documentElement; if (!t?.g) { delete r.dataset.g; delete r.dataset.gc; r.style.removeProperty('--tw'); return; }
    for (const f of ['base', t.g]) if (!document.getElementById('th-' + f)) { const l = document.createElement('link'); l.id = 'th-' + f; l.rel = 'stylesheet'; l.href = `themes/${f}.css`; document.head.append(l); }
    r.dataset.g = t.g; r.dataset.gc = t.c; t.p ? r.style.setProperty('--tw', t.p) : r.style.removeProperty('--tw');
  }
  // Chaque thème a son icône animée, dans un petit fichier à part
  const ico = box.querySelector('.ico');
  window.ouverture = (g, h) => { if (document.documentElement.dataset.g !== g) return; ico.querySelector('.th')?.remove(); if (box.hidden) return; const d = document.createElement('div'); d.className = 'th'; d.dataset.k = g; d.innerHTML = h; ico.append(d); };
  function anime(g) { const o = ico.querySelector('.th'); if (o?.dataset.k === g && g) return; o?.remove(); if (!g) return; const s = document.createElement('script'); s.src = `themes/ouverture-${g}.js`; s.onload = () => s.remove(); document.head.append(s); }
  function play(again) {
    const m = read(), l = m.l || [], pub = location.hash.startsWith('#w-'), x = !pub && l.length ? l[(m.n || 0) % l.length] : null; box.dataset.c = m.c || 'rose'; habille(pub ? null : m.t); anime(pub ? '' : m.t?.g); clearTimeout(timer); box.classList.remove('off'); box.hidden = false; say.textContent = ''; from = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => { from = performance.now(); }));
    const p = document.createElement('p'); p.className = 'wm'; p.textContent = 'Mootybrary';
    if (x) {
      const w = x.q.split(' '), q = document.createElement('blockquote'), c = document.createElement('cite'), v = Math.min(.07, 1.3 / w.length); say.style.setProperty('--v', v + 's'); say.style.setProperty('--n', w.length); if (x.q.length > 120) q.className = x.q.length > 180 ? 'long xl' : 'long';
      w.forEach((t, i) => { const s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = t; q.append(s, ' '); }); c.textContent = x.t + (x.a ? ', ' + x.a : ''); say.append(q, c); write({ ...m, n: (m.n || 0) + 1 });
    } else say.append(p);
    need = x ? Math.min(4400, 2600 + x.q.length * 12) : 2600; // toujours au moins un tour complet de la comète
    end = again ? 1 : null;
  }
  // Un toucher suffit pour entrer, dès que l'appli est prête
  box.addEventListener('click', () => { need = 0; if (end) close(); });
  window.boot = { ready() { if (end) return; end = 1; timer = setTimeout(close, Math.max(0, need - (performance.now() - from))); }, theme(t) { habille(t); if (!box.hidden) anime(t?.g); const m = read(); if (JSON.stringify(m.t || null) !== JSON.stringify(t)) write({ ...m, t }); }, keep(l, c) { const m = read(); write({ ...m, l, c, n: l.length ? (m.n || 0) % l.length : 0 }); }, forget() { try { localStorage.removeItem(KEY); } catch { } habille(null); anime(''); }, play: () => play(true) };
  play();
})();
