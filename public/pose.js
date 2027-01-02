// Installer l'appli : reconnaître l'appareil, puis expliquer comment la poser sur l'écran d'accueil.
const KEY = 'mooty-pose', PAUSE = 30 * 864e5;

/** L'appareil et le navigateur : { k: 'ios' | 'android' | 'ordi', nav, dedans }. dedans : page ouverte à l'intérieur d'une autre appli, d'où l'on ne peut rien installer */
export function appareil(ua, points = 0) {
  const ipad = /Macintosh/.test(ua) && points > 1, k = ipad || /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : 'ordi';
  const nav = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua) ? 'autre' : /Firefox\//.test(ua) ? 'firefox' : /SamsungBrowser/.test(ua) ? 'samsung' : /Edg|Chrome\//.test(ua) ? 'chrome' : /Safari\//.test(ua) ? 'safari' : 'autre';
  const dedans = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|BytedanceWebview|LinkedInApp/.test(ua) || k === 'android' && /; wv\)/.test(ua) || k === 'ios' && !/Safari\//.test(ua);
  return { k, nav, dedans, ipad: ipad || /iPad/.test(ua) };
}

const s = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PARTAGE = s('M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2'), POINTS = s('M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.2" stroke-linecap="round'), PLUS = s('M5 4h14v16H5zM12 8.500v7M8.500 12h7'), OK = s('M5 12.500l4.500 4.500L19 7'), ECRAN = s('M3 5h18v11H3zM12 7.500v5M9.500 10.500l2.500 2.500 2.500-2.500M8 20h8'), GLOBE = s('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18');

/** Les gestes à faire : [icône, texte]. a est l'appareil reconnu, ou un autre choisi à la main */
export function gestes(k, a) {
  const ici = k === a.k, sors = ici && a.dedans;
  if (k === 'ios') return [
    ...(sors ? [[GLOBE, 'Ouvre cette page dans <b>Safari</b> : ici, tu es à l\'intérieur d\'une autre appli.']] : []),
    [PARTAGE, ici && a.nav === 'autre' && !sors ? 'Touche <b>Partager</b>, dans la barre d\'adresse ou dans le menu.' : 'Dans Safari, touche <b>Partager</b>. Si tu ne le vois pas, il est dans le menu de la barre d\'adresse.'],
    [PLUS, 'Fais défiler, puis touche <b>Sur l\'écran d\'accueil</b>.'],
    [OK, 'Laisse <b>Ouvrir comme app web</b> activé s\'il apparaît, puis touche <b>Ajouter</b>.']];
  if (k === 'android') return [
    ...(sors ? [[GLOBE, 'Ouvre cette page dans <b>Chrome</b> : ici, tu es à l\'intérieur d\'une autre appli.']] : []),
    [POINTS, ici && a.nav === 'samsung' ? 'Ouvre le <b>menu</b> du navigateur, en bas à droite.' : 'Ouvre le <b>menu</b> du navigateur, à côté de l\'adresse.'],
    [PLUS, 'Touche <b>Ajouter à l\'écran d\'accueil</b> ou <b>Installer</b>, selon ton navigateur.'],
    [OK, 'Confirme : l\'icône arrive avec tes autres applis.']];
  if (ici && a.nav === 'safari') return [[PARTAGE, 'Dans Safari, ouvre le menu <b>Fichier</b>.'], [PLUS, 'Choisis <b>Ajouter au Dock</b>.'], [OK, 'Confirme avec <b>Ajouter</b>.']];
  return [...(ici && a.nav === 'firefox' ? [[GLOBE, 'Ouvre cette page dans <b>Chrome</b> ou <b>Edge</b>.']] : []), [ECRAN, 'Clique sur l\'icône <b>Installer</b>, au bout de la barre d\'adresse de Chrome ou Edge.'], [OK, 'Confirme avec <b>Installer</b>.']];
}

const NOMS = { ios: 'iPhone', android: 'Android', ordi: 'Ordinateur' };
let moi, invite = null, apres = () => { };
const lis = () => { try { return localStorage.getItem(KEY); } catch { } }, ecris = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { } };
const posee = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches);
const cache = v => { ecris(v); volet(false); };

/** À appeler une fois. Chrome, Edge et Samsung Internet préviennent quand ils savent installer en un toucher */
export function guette(f) {
  apres = f; moi = appareil(navigator.userAgent, navigator.maxTouchPoints);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (lis() === 'fait') ecris(null); apres(); }); // l'appli a donc été enlevée depuis
  addEventListener('appinstalled', () => { invite = null; cache('fait'); document.getElementById('mots')?.close(); });
}
/** Montre ou retire le petit volet du bas */
export function volet(on) {
  const e = document.getElementById('pose'), v = lis(); on = on && !posee() && v !== 'fait' && !(Date.now() - v < PAUSE);
  document.body.classList.toggle('posable', on); if (!on) { e.innerHTML = ''; return; }
  const h = `<img src="${document.querySelector('link[rel=icon]').getAttribute('href')}" alt=""><p><strong>Installe l'appli</strong><span>${invite ? 'En un toucher, sans magasin' : moi.k === 'ios' ? `Sur ${moi.ipad ? 'iPad' : 'iPhone'}, en 3 gestes` : moi.k === 'android' ? 'Sur Android, en 3 gestes' : 'Sur ton ordinateur ou ton téléphone'}</span></p><button class="btn" data-act="pose">${invite ? 'Installer' : 'Voir'}</button><button class="px" data-act="posenon" aria-label="Plus tard">${s('M5 5l14 14M19 5 5 19')}</button>`;
  if (!e.innerHTML || volet.h !== h) e.innerHTML = volet.h = h;
}
export const plusTard = () => cache(String(Date.now()));
/** Installe directement si le navigateur le permet, sinon ouvre le mode d'emploi dans un volet de verre */
export async function installe(glass, copie, guide) {
  if (invite && !guide) { const p = invite; invite = null; p.prompt(); const { outcome } = await p.userChoice; outcome === 'accepted' ? cache('fait') : apres(); return; }
  let k = moi.k;
  const corps = () => `<div class="pot" role="group" aria-label="Ton appareil">${Object.entries(NOMS).map(([x, n]) => `<button data-k="${x}" aria-pressed="${x === k}">${x === 'ios' && moi.ipad ? 'iPad' : n}</button>`).join('')}</div><ol>${gestes(k, moi).map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join('')}</ol>${k === 'ios' ? '<p class="pon">À la première ouverture, reconnecte-toi avec Google : tu retrouves tous tes livres.</p>' : ''}${k !== moi.k || moi.dedans || k === 'ordi' && moi.nav === 'firefox' ? '<button class="btn alt" data-k="lien">Copier le lien de l\'appli</button>' : ''}`;
  glass(`<h2 id="mots-t">Installer l'appli</h2><p class="pon">Pas besoin de magasin d'applis : elle s'ajoute depuis le navigateur.</p><div class="poc">${corps()}</div><div class="row"><button class="btn alt" data-k="fin">Fermer</button><button class="btn" data-k="fait">C'est fait</button></div>`, (b, d) => {
    const v = b.dataset.k; if (v === 'fait') { cache('fait'); return true; } if (v === 'fin') return true;
    if (v === 'lien') { copie(location.origin + '/'); return false; }
    k = v; d.querySelector('.poc').innerHTML = corps(); d.querySelector(`[data-k=${k}]`).focus(); return false;
  });
}
