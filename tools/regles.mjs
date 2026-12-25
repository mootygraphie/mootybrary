// Vérifie firestore.rules dans l'émulateur : chacun chez soi, accès sur activation.
// Usage : npx firebase-tools emulators:exec --only firestore --project demo-mooty "node tools/regles.mjs"
import { readFile } from 'node:fs/promises';
const HOST = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'}`, DB = 'projects/demo-mooty/databases/(default)', DOC = `${HOST}/v1/${DB}/documents/`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const as = (uid, email, ok = true) => `Bearer ${b64({ alg: 'none' })}.${b64({ sub: uid, user_id: uid, aud: 'demo-mooty', iss: 'https://securetoken.google.com/demo-mooty', iat: 1, exp: 9e9, email, email_verified: ok, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`;
const val = v => typeof v === 'string' ? { stringValue: v } : { arrayValue: { values: v.map(val) } }, doc = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)])) });
const call = async (who, m, path, body) => (await fetch(DOC + path, { method: m, headers: { 'content-type': 'application/json', ...who && { authorization: who } }, body: body && JSON.stringify(doc(body)) })).status;
const rules = (await readFile(new URL('../firestore.rules', import.meta.url), 'utf8')).replaceAll('ADRESSE_AUTORISEE', 'proprio@exemple.fr');
const put = await fetch(`${HOST}/emulator/v1/projects/demo-mooty:securityRules`, { method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: rules }] } }) }); if (!put.ok) throw Error(await put.text());
await fetch(`${HOST}/emulator/v1/${DB}/documents`, { method: 'DELETE' });

const P = as('p', 'proprio@exemple.fr'), I = as('i', 'Invite@Exemple.fr'), J = as('j', 'autre@exemple.fr'), X = as('x', 'inconnu@exemple.fr'), F = as('f', 'invite@exemple.fr', false), at = { at: '2026-12-25' }; let bad = 0, n = 0;
/** ok : la base doit-elle accepter ? */
const t = async (ok, what, ...a) => { const s = await call(...a), pass = ok ? s === 200 : s === 403; n++; if (!pass) bad++; console.log(`${pass ? 'ok ' : 'NON'} ${what} (${s})`); };
await t(true, 'le propriétaire écrit ses livres', P, 'PATCH', 'users/p/books/a', { t: 'x' });
await t(false, 'une adresse non activée est refusée', I, 'PATCH', 'users/i/books/a', { t: 'x' });
await t(false, 'une adresse non activée ne s\'active pas elle-même', I, 'PATCH', 'acces/invite@exemple.fr', at);
await t(true, 'le propriétaire active une adresse', P, 'PATCH', 'acces/invite@exemple.fr', at);
await t(true, 'et une deuxième', P, 'PATCH', 'acces/autre@exemple.fr', at);
await t(false, 'pas d\'adresse avec majuscules', P, 'PATCH', 'acces/Invite@exemple.fr', at);
await t(true, 'l\'invité écrit ses livres, majuscules ou non', I, 'PATCH', 'users/i/books/a', { t: 'x' });
await t(true, 'l\'invité lit ses livres', I, 'GET', 'users/i/books');
await t(false, 'adresse activée mais non vérifiée', F, 'GET', 'users/f/books');
for (const [w, who, uid] of [['propriétaire → invité', P, 'i'], ['invité → propriétaire', I, 'p'], ['invité → autre invité', I, 'j'], ['inconnu → invité', X, 'i'], ['sans compte → invité', null, 'i']]) {
  await t(false, `${w} : lire les livres`, who, 'GET', `users/${uid}/books`); await t(false, `${w} : lire les réglages`, who, 'GET', `users/${uid}/meta/main`); await t(false, `${w} : écrire`, who, 'PATCH', `users/${uid}/books/z`, { t: 'x' });
}
for (const [w, who] of [['invité', I], ['inconnu', X], ['sans compte', null]]) { await t(false, `${w} : voir les comptes activés`, who, 'GET', 'acces'); await t(false, `${w} : activer quelqu'un`, who, 'PATCH', 'acces/z@exemple.fr', at); await t(false, `${w} : lister les envies`, who, 'GET', 'wishlists'); }
await t(false, 'invité : lire même sa propre activation', I, 'GET', 'acces/invite@exemple.fr');
await t(true, 'l\'invité publie ses envies', I, 'PATCH', 'wishlists/wi', { owner: 'i', name: 'I', ids: ['a'], items: [] });
await t(true, 'et les met à jour', I, 'PATCH', 'wishlists/wi', { owner: 'i', name: 'I2', ids: ['a'], items: [] });
await t(false, 'un autre invité ne les modifie pas', J, 'PATCH', 'wishlists/wi', { owner: 'j', name: 'J', ids: [], items: [] });
await t(false, 'ni le propriétaire', P, 'PATCH', 'wishlists/wi', { owner: 'i', name: 'P', ids: [], items: [] });
await t(false, 'ni ne les efface', J, 'DELETE', 'wishlists/wi');
await t(false, 'publier au nom d\'un autre', J, 'PATCH', 'wishlists/wj', { owner: 'i', name: 'J', ids: [], items: [] });
await t(true, 'le lien reste lisible sans compte', null, 'GET', 'wishlists/wi');
await t(false, 'un autre invité n\'efface pas les réservations', J, 'DELETE', 'wishlists/wi/res/a');
await t(true, 'l\'invité efface les siennes', I, 'DELETE', 'wishlists/wi/res/a');
await t(true, 'le propriétaire retire l\'invité', P, 'DELETE', 'acces/invite@exemple.fr');
await t(false, 'l\'invité retiré n\'entre plus', I, 'GET', 'users/i/books');
await t(true, 'l\'autre invité entre toujours', J, 'PATCH', 'users/j/books/a', { t: 'x' });
console.log(bad ? `${bad} échec(s) sur ${n}` : `${n} vérifications réussies`); process.exit(bad ? 1 : 0);
