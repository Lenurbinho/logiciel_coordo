/* Test automatique du verrouillage de l'écriture à la régie, sur le simulateur Firebase
   (jamais sur la vraie base).
   Usage : installer le simulateur HORS du projet, y copier outils/tests/firebase.json et
   database.rules.json, puis lancer depuis ce dossier :
     mkdir -p /tmp/emu && cd /tmp/emu && npm i firebase-tools@13
     cp <dépôt>/outils/tests/firebase.json <dépôt>/database.rules.json .
     npx firebase emulators:exec --project demo-coordo --only database,auth "node <dépôt>/outils/tests/verrou-regie.js <dépôt> /tmp"
   Scénario : régie officielle, poste, tentatives d'écriture pirates, 2e régie sans puis avec la clé. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.argv[2], OUT = process.argv[3];
const EMU_CFG = `window.COORDO_FIREBASE = { apiKey: "demo-key", authDomain: "demo-coordo.firebaseapp.com", databaseURL: "http://127.0.0.1:9000/?ns=demo-coordo-default-rtdb", projectId: "demo-coordo" };
window.COORDO_FIREBASE_EMU = { db: 9000, auth: 9099 };`;
const res = []; const ok = (name, cond, extra) => { res.push(cond); console.log((cond ? '✅ ' : '❌ ') + name + (extra ? ' — ' + extra : '')); };
(async () => {
  const server = http.createServer((q, r) => { const u = q.url.split('?')[0];
    if (u === '/js/firebase-config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(EMU_CFG); }
    const f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(k => server.listen(0, k)); const B = 'http://127.0.0.1:' + server.address().port + '/';
  const br = await chromium.launch(); const errs = [];
  const watch = (p, n) => { p.on('console', m => { if (m.type() === 'error') errs.push(n + ': ' + m.text()); }); p.on('pageerror', e => errs.push(n + ': ' + e)); };
  const body = p => p.evaluate(() => document.body.innerText);

  // 1. Régie officielle (ordinateur du topeur)
  const A = await br.newContext({ viewport: { width: 1500, height: 1000 } });
  const ed = await A.newPage(); watch(ed, 'éditeur');
  await ed.goto(B + 'index.html'); await ed.waitForTimeout(400);
  const id = await ed.evaluate(() => JSON.parse(localStorage.getItem('coordo.lib'))[0].id);
  await ed.goto(B + 'index.html#e=' + id); await ed.waitForTimeout(400);
  const [rg] = await Promise.all([A.waitForEvent('page'), ed.click('[data-act="go-live"]')]); watch(rg, 'régie');
  await rg.waitForTimeout(3500);
  const code = await rg.evaluate(() => (document.body.innerText.match(/code ([A-Z0-9]{6})/) || [])[1]);
  const key = await rg.evaluate(c => localStorage.getItem('coordo.regiekey.' + c), code);
  ok('Régie : écriture verrouillée à son profit', /Écriture verrouillée/.test(await body(rg)), 'code ' + code);
  const plan = await rg.evaluate(() => localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('coordo.liveplan.'))));
  ok('La clé régie n\'est pas dans le conducteur partagé', !!key && !plan.includes(key));
  ok('La clé régie n\'est pas dans les liens des postes', !(await rg.evaluate(() => document.getElementById('links').innerHTML)).includes(key));

  // 2. Téléphone Speaker
  const P = await br.newContext({ viewport: { width: 400, height: 860 } });
  const ps = await P.newPage(); watch(ps, 'poste');
  await ps.goto(B + `live.html?code=${code}&poste=speaker`); await ps.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) { await rg.keyboard.press('Space'); await rg.waitForTimeout(300); }
  await ps.waitForTimeout(800);
  ok('Le poste suit les tops de la régie', /MAINTENANT\s+MESSAGES PARTENAIRES/.test(await body(ps)));

  // 3. Tentatives d'écriture pirates
  const tryW = (p, ref, val) => p.evaluate(async ([ref, val]) => { try { await firebase.database().ref(ref).set(val); return 'ÉCRIT'; } catch (e) { return 'refusé'; } }, [ref, val]);
  ok('Un poste (sans connexion) ne peut pas modifier le live', (await tryW(ps, `events/${code}/live/cur`, 0)) === 'refusé');
  const C = await br.newContext(); const pir = await C.newPage(); watch(pir, 'pirate');
  await pir.goto(B + `live.html?code=${code}&poste=dj`); await pir.waitForTimeout(1500);
  await pir.evaluate(async () => { await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); await firebase.auth().signInAnonymously(); });
  ok('Un appareil connecté sans clé ne peut pas modifier le live', (await tryW(pir, `events/${code}/live/cur`, 0)) === 'refusé');
  ok('… ni remplacer la clé régie', (await tryW(pir, `secrets/${code}`, 'x'.repeat(24))) === 'refusé');
  const uid = await pir.evaluate(() => firebase.auth().currentUser.uid);
  ok('… ni s\'inscrire comme régie avec une fausse clé', (await tryW(pir, `admins/${code}/${uid}`, 'y'.repeat(24))) === 'refusé');
  ok('… ni lire la clé régie', (await pir.evaluate(async c => { try { await firebase.database().ref('secrets/' + c).get(); return 'LU'; } catch (e) { return 'refusé'; } }, code)) === 'refusé');
  ok('… ni créer un faux événement sans clé (nouveau code)', (await tryW(pir, `events/ZZZZZZ/live/cur`, 0)) === 'refusé');
  await pir.waitForTimeout(500);
  ok('Le poste affiche toujours la bonne action après les attaques', /MAINTENANT\s+MESSAGES PARTENAIRES/.test(await body(ps)));

  // 4. Deuxième ordinateur de régie, sans clé
  const D = await br.newContext({ viewport: { width: 1500, height: 1000 } });
  const r2 = await D.newPage(); watch(r2, 'régie 2');
  await r2.goto(B + `live.html?regie=1&code=${code}`); await r2.waitForTimeout(3500);
  ok('Régie sans clé : affichée en LECTURE SEULE', /RÉGIE EN LECTURE SEULE/.test(await body(r2)));
  await r2.screenshot({ path: OUT + '/lock-regie2-lecture-seule.png' });
  await r2.keyboard.press('Space'); await r2.waitForTimeout(800);
  ok('Régie sans clé : son TOP est refusé, le poste ne bouge pas', /MAINTENANT\s+MESSAGES PARTENAIRES/.test(await body(ps)));
  // reprise en main avec la clé
  await r2.click('#rk-box summary'); await r2.fill('#rk-input', key);
  await Promise.all([r2.waitForNavigation(), r2.click('#rk-take')]); await r2.waitForTimeout(3500);
  ok('Régie 2 avec la clé : écriture autorisée', /Écriture verrouillée/.test(await body(r2)) && !/LECTURE SEULE/.test(await body(r2)));
  await r2.keyboard.press('Space'); await r2.waitForTimeout(1000);
  ok('Régie 2 : son TOP arrive sur le poste', /MAINTENANT\s+ANNONCE MASCOTTE/.test(await body(ps)));
  await rg.waitForTimeout(500);
  ok('La régie 1 voit le top de la régie 2', /ANNONCE MASCOTTE/.test(await rg.evaluate(() => document.getElementById('rg-now').innerText)));
  await rg.screenshot({ path: OUT + '/lock-regie1.png' });
  const realErr = errs.filter(e => !/permission_denied|PERMISSION_DENIED|Écriture refusée/i.test(e));
  ok('Aucune erreur console (hors refus volontaires)', realErr.length === 0, realErr.join(' | '));
  await br.close(); server.close();
  console.log(res.every(Boolean) ? '\nTOUT EST OK' : '\nÉCHECS : ' + res.filter(x => !x).length);
})().catch(e => { console.error('PLANTAGE', e); process.exit(1); });
