// Huit designs : chacun compose sa propre page d'accueil. Couleurs, typographies et matières sont dans style.css.
import { esc } from './lib.js';
export const SKINS = {
  nebuleuse: ['Nébuleuse', 'La grande sœur de Mooty Money : nuit violette, livre en orbite.', ['#170a35', '#f58abb', '#a98be8'], '#170a35'],
  projection: ['Projection', 'Esprit Letterboxd : l\'affiche en plein écran, les étoiles et l\'histogramme.', ['#14181c', '#00c030', '#ff8000', '#40bcf4'], '#14181c'],
  beton: ['Béton', 'Brutaliste : chiffres géants, filets noirs, aucune politesse.', ['#dcdcd6', '#000', '#e6ff00'], '#dcdcd6'],
  passerelle: ['Passerelle', 'Console de vaisseau : panneaux arrondis et écran principal.', ['#000', '#ff9e54', '#c69be0', '#8fb5ef'], '#000000'],
  chroma: ['Chroma', 'Chaque livre repeint tout l\'écran. On glisse de l\'un à l\'autre.', ['#e8432e', '#ffc23d', '#1c6b57', '#2b2f8f'], '#111111'],
  collage: ['Collage', 'Carnet de lecture : photos scotchées, papier et feutre.', ['#f3e3dc', '#e85d75', '#5aa9a3', '#ffd34e'], '#f3e3dc'],
  arcade: ['Arcade', 'Jeu 16 bits : tes couvertures en pixels, ta lecture en points de vie.', ['#262144', '#ffcd4b', '#4fd0a5', '#f0567a'], '#262144'],
  vitrine: ['Vitrine', 'Cabinet de collectionneur : niches éclairées, bois et velours.', ['#2b1015', '#e9b872', '#7c2f35'], '#1d0a0e']
};
const st = r => r ? '★'.repeat(r) + (r % 1 ? '½' : '') : '';
const S = Array.from({ length: 46 }, (_, i) => `<circle cx="${i * 83 % 400}" cy="${i * 157 % 560}" r="${i % 7 ? .8 : 1.7}" fill="${i % 5 ? '#fff' : '#ffc6de'}" opacity="${.35 + i % 4 * .2}"/>`).join('');
export const HOME = {
  nebuleuse: c => `<section class="hm neb"><svg class="sky" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S}</svg>
    <div class="orbit"><svg viewBox="0 0 380 380" aria-hidden="true"><circle cx="190" cy="190" r="176" class="o1"/><circle cx="190" cy="190" r="122" class="o2"/><circle cx="190" cy="190" r="122" class="o3" pathLength="100" stroke-dasharray="${c.pct} 100" transform="rotate(-90 190 190)"/></svg>
    ${c.cur ? `<button class="sun" data-act="open" data-id="${esc(c.cur.id)}" aria-label="${esc(c.cur.t)}">${c.cv(c.cur)}</button>` : ''}<div class="moons">${c.rec.slice(0, 6).map((b, i, a) => `<button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}" style="--a:${i * 360 / a.length}deg"><span>${c.cv(b)}</span></button>`).join('')}</div></div>
    ${c.cur ? `<p class="huge">${c.pct}<small>%</small></p><h1>${esc(c.cur.t)}</h1><p>${esc(c.cur.a)}</p>` : `<h1>${c.n} livres en orbite</h1>`}
    <div class="trio"><span><b>${c.n}</b>lus</span><span><b>${c.avg}</b>moyenne</span><span><b>${c.rel}</b>reliques</span></div></section>`,

  projection: c => { const h = [1, 2, 3, 4, 5].flatMap(n => [n - .5, n]).map(r => c.lu.filter(b => b.r === r).length), m = Math.max(1, ...h), b = c.cur || c.rec[0]; return `<section class="hm proj">${b ? `<div class="back">${c.cv(b)}</div><div class="feat"><button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${c.cv(b)}</button><div><p class="lb">${c.cur ? 'En cours' : 'Dernière lecture'}</p><h1>${esc(b.t)}</h1><p>${b.y || ''} <b>${esc(b.a)}</b></p>${c.cur ? `<div class="bar"><i style="width:${c.pct}%"></i></div><p>${c.pct} %</p>` : ''}</div></div>` : '<h1>Ta première affiche t\'attend</h1>'}
    <h2 class="lb">Récemment lus</h2><div class="reel">${c.rec.map(b => `<button data-act="open" data-id="${esc(b.id)}">${c.cv(b)}<span class="st">${st(b.r)}</span></button>`).join('')}</div>
    <h2 class="lb">Tes notes <span>${c.n}</span></h2><div class="histo"><i>★</i>${h.map(n => `<span style="height:${4 + n / m * 92}%" title="${n}"></span>`).join('')}<i>★★★★★</i></div></section>`; },

  beton: c => `<section class="hm bet"><p class="num">${c.n}</p><p class="cap">LIVRES<br>LUS<br>${c.pages}<br>PAGES</p>
    <div class="tape" aria-hidden="true"><span>${(c.rec.map(b => esc(b.t.toUpperCase())).join(' ■ ') + ' ■ ').repeat(2)}</span></div>
    ${c.cur ? `<button class="slab" data-act="open" data-id="${esc(c.cur.id)}">${c.cv(c.cur)}<span><em>EN COURS</em><strong>${esc(c.cur.t)}</strong><u>${esc(c.cur.a)}</u></span><b class="p" style="--p:${c.pct}%"><i>${c.pct}%</i></b></button>` : ''}
    <table><tbody>${c.rec.slice(0, 5).map(b => `<tr data-act="open" data-id="${esc(b.id)}"><td><button>${esc(b.t)}</button></td><td>${b.r ? String(b.r).replace('.', ',') : '–'}</td></tr>`).join('')}</tbody></table></section>`,

  passerelle: c => `<section class="hm pas"><div class="el tl"><b>MOOTYBRARY</b></div><div class="rail"><i>${c.n}</i><i>LUS</i><i>${c.avg}</i><i>NOTE</i><i>${c.rel}</i><i>RELIQUES</i><i></i></div>
    <div class="view">${c.cur ? `<button data-act="open" data-id="${esc(c.cur.id)}" aria-label="${esc(c.cur.t)}"><svg viewBox="0 0 280 300" aria-hidden="true"><g>${Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 60 + i * 37 % 120, l = 8 + i % 5 * 9; return `<path d="M${140 + Math.cos(a) * r} ${150 + Math.sin(a) * r}l${Math.cos(a) * l} ${Math.sin(a) * l}"/>`; }).join('')}</g></svg>${c.cv(c.cur)}</button><h1>${esc(c.cur.t)}</h1><p>${esc(c.cur.a)}</p><div class="seg">${Array.from({ length: 20 }, (_, i) => `<i class="${i * 5 < c.pct ? 'on' : ''}"></i>`).join('')}</div><p class="dist">Distance parcourue <b>${c.pct} %</b></p>` : '<h1>Aucune destination</h1><p>Choisis un livre dans ta PAL.</p>'}</div>
    <div class="el bl"><b>JOURNAL DE BORD</b></div><div class="log">${c.rec.slice(0, 4).map((b, i) => `<button data-act="open" data-id="${esc(b.id)}"><i>${String(c.n - i).padStart(3, '0')}</i><span>${esc(b.t)}</span><b>${b.r ? String(b.r).replace('.', ',') : ''}</b></button>`).join('')}</div></section>`,

  chroma: c => `<section class="hm chr">${[c.cur, ...c.rec].filter(Boolean).slice(0, 7).map((b, i) => `<button data-act="open" data-id="${esc(b.id)}" style="--c:${c.col(b)};--t:${c.ink(b)}"><strong>${esc(b.t)}</strong><span class="pic">${c.cv(b)}</span><span class="ft"><span>${esc(b.a)}</span><b>${b === c.cur ? c.pct + ' %' : st(b.r) || 'À noter'}</b></span>${b === c.cur ? `<i class="wash" style="height:${c.pct}%"></i>` : ''}</button>`).join('') || '<div class="empty"><h1>Ajoute un livre, je repeins tout.</h1></div>'}</section>`,

  collage: c => `<section class="hm col"><svg class="dood" viewBox="0 0 390 520" aria-hidden="true"><path d="M28 70q30-40 62-6t66-14" /><path d="M318 330q26-22 40 6t-22 34-30-26 22-44"/><path d="m40 392 8 18 20 2-15 13 5 19-18-10-17 10 4-19-15-13 20-2z" class="f"/><path d="M300 60l10 26 26-6-18 20 16 22-26-8-14 24-2-28-27-6 25-12z" class="g"/></svg>
    <h1>Mes livres<br><em>à moi</em></h1>${c.cur ? `<button class="pola main" data-act="open" data-id="${esc(c.cur.id)}">${c.cv(c.cur)}<span>page ${c.cur.page || 0}, ça avance !</span></button>` : ''}
    ${c.rec.slice(0, 4).map((b, i) => `<button class="pola p${i}" data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${c.cv(b)}<span>${st(b.r)}</span></button>`).join('')}<p class="stk"><b>${c.n}</b> lus</p><p class="lab">${c.cur ? c.pct + ' %' : 'coucou'}</p></section>`,

  arcade: c => `<section class="hm arc"><div class="hud"><span>LV ${c.lvl.n}</span><span class="xp"><i style="width:${c.lvl.left / c.lvl.need * 100}%"></i></span><span>${c.rel} ♦</span></div>
    <div class="room"><svg viewBox="0 0 96 78" shape-rendering="crispEdges" aria-hidden="true"><path fill="#3a3268" d="M0 0h96v58H0z"/><path fill="#453c7c" d="M0 0h8v58H0zM16 0h8v58h-8zM32 0h8v58h-8zM48 0h8v58h-8zM64 0h8v58h-8zM80 0h8v58h-8z"/><path fill="#8a4b36" d="M0 58h96v20H0z"/><path fill="#a65e42" d="M0 58h96v2H0zM0 66h96v1H0zM12 60h1v6h-1zM52 60h1v6h-1zM32 67h1v11h-1zM74 67h1v11h-1z"/><path fill="#5b3324" d="M4 8h54v50H4z"/><path fill="#2a1b2e" d="M7 11h48v21H7zM7 35h48v21H7z"/><path fill="#c27a4e" d="M4 8h54v2H4zM4 32h54v3H4zM4 56h54v2H4z"/><path fill="#181431" d="M67 8h22v20H67z"/><path fill="#ffcd4b" d="M80 11h5v5h-5zM79 12h7v3h-7z"/><path fill="#fff" d="M70 12h1v1h-1zM74 20h1v1h-1zM71 24h1v1h-1zM84 22h1v1h-1z"/><path fill="#c27a4e" d="M65 6h26v2H65zM65 28h26v2H65zM65 6h2v24h-2zM89 6h2v24h-2z"/></svg>
      <div class="pxs">${c.rec.slice(0, 6).map(b => `<button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${c.px(b)}</button>`).join('')}</div>
      <svg class="hero" viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0567a" d="M4 1h8v2H4zM3 3h10v2H3z"/><path fill="#ffd9b0" d="M4 5h8v5H4z"/><path fill="#241c3c" d="M6 6h1v2H6zM10 6h1v2h-1z"/><path fill="#4fd0a5" d="M3 10h10v6H3z"/><path fill="#ffd9b0" d="M2 11h1v3H2zM13 11h1v3h-1z"/><path fill="#fff6df" d="M4 11h4v4H4zM9 11h4v4H9z"/><path fill="#c2452f" d="M8 10h1v6H8zM4 15h9v1H4z"/><path fill="#2f2a5c" d="M4 16h3v3H4zM9 16h3v3H9z"/></svg></div>
    ${c.cur ? `<button class="talk" data-act="open" data-id="${esc(c.cur.id)}">${c.px(c.cur)}<span><b>${esc(c.cur.t)}</b><br>PV restants : ${100 - c.pct}<i class="hp"><i style="width:${100 - c.pct}%"></i></i>▶ Continuer</span></button>` : `<div class="talk"><span>Choisis ta prochaine quête dans la PAL !</span></div>`}</section>`,

  vitrine: c => `<section class="hm vit"><p class="plq">Collection Mootybrary</p>${c.cur ? `<button class="niche big" data-act="open" data-id="${esc(c.cur.id)}">${c.cv(c.cur)}<i class="stand"></i></button><p class="plate"><strong>${esc(c.cur.t)}</strong><br>${esc(c.cur.a)}, ${c.pct} % lu</p>` : ''}
    <div class="row3">${c.rec.slice(0, 3).map(b => `<button class="niche" data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${c.cv(b)}<i class="stand"></i></button>`).join('')}</div>
    <div class="row3 low">${c.relics.slice(0, 3).map(r => `<button class="niche" data-act="go" data-v="jouer" aria-label="Relique">${r}<i class="stand"></i></button>`).join('')}</div></section>`
};
