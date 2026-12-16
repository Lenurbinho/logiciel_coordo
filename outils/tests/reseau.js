/* Test automatique des coupures réseau, sur le simulateur Firebase (jamais sur la vraie base).
   Usage : installer le simulateur HORS du projet, y copier outils/tests/firebase.json et
   database.rules.json, puis lancer depuis ce dossier :
     mkdir -p /tmp/emu && cd /tmp/emu && npm i firebase-tools@13
     cp <dépôt>/outils/tests/firebase.json <dépôt>/database.rules.json .
     npx firebase emulators:exec --project demo-coordo --only database,auth "node <dépôt>/outils/tests/reseau.js <dépôt> /tmp"
   Scénarios : poste coupé, régie coupée (tops hors ligne), régie rechargée sans réseau,
   poste rouvert sans réseau, signal de vie de la régie. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || '../..'), OUT = process.argv[3] || '/tmp';
const EMU_CFG = `window.COORDO_FIREBASE = { apiKey: "demo-key", authDomain: "demo-coordo.firebaseapp.com", databaseURL: "http://127.0.0.1:9000/?ns=demo-coordo-default-rtdb", projectId: "demo-coordo" };
window.COORDO_FIREBASE_EMU = { db: 9000, auth: 9099 };`;
const res = []; const ok = (name, cond, extra) => { res.push(!!cond); console.log((cond ? '✅ ' : '❌ ') + name + (extra ? ' — ' + extra : '')); };
(async () => {
  const server = http.createServer((q, r) => { const u = q.url.split('?')[0];
    if (u === '/js/firebase-config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(EMU_CFG); }
    const f = path.join(ROOT, u === '/' ? 'index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(k => server.listen(0, '127.0.0.1', k)); const B = 'http://127.0.0.1:' + server.address().port + '/';
  const br = await chromium.launch(); const errs = [];
  const watch = (p, n) => { p.on('console', m => { if (m.type() === 'error') errs.push(n + ': ' + m.text()); }); p.on('pageerror', e => errs.push(n + ': ' + e)); };
  const cur = (p, sel) => p.evaluate(s => { const e = document.getElementById(s); return e ? e.innerText.replace(/\s+/g, ' ') : ''; }, sel);
  const label = async p => (await cur(p, 'ps-main')).replace(/^.*?MAINTENANT\s*/, '').slice(0, 40);
  const rgLabel = async p => (await cur(p, 'rg-now')).replace(/^EN COURS.*?\)\s*/, '').slice(0, 40);
  const bar = p => p.evaluate(() => { const b = document.getElementById('netbar'); return b && b.classList.contains('on') ? b.textContent : ''; });
  const waitFor = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await new Promise(r => setTimeout(r, 100)); } return null; };
  const curOf = p => p.evaluate(() => window.COORDO_LIVE && window.COORDO_LIVE.live ? window.COORDO_LIVE.live.cur : null);
  const sameAsRegie = (ps, rg) => async () => { const a = await curOf(rg), b = await curOf(ps); return a != null && a >= 0 && a === b; };

  // Préparation : régie + poste Speaker
  const A = await br.newContext({ viewport: { width: 1500, height: 1000 } });
  const ed = await A.newPage(); watch(ed, 'éditeur');
  await ed.goto(B + 'index.html'); await ed.waitForTimeout(500);
  const id = await ed.evaluate(() => JSON.parse(localStorage.getItem('coordo.lib'))[0].id);
  await ed.goto(B + 'index.html#e=' + id); await ed.waitForTimeout(500);
  const [rg] = await Promise.all([A.waitForEvent('page'), ed.click('[data-act="go-live"]')]); watch(rg, 'régie');
  await rg.waitForTimeout(3500);
  const code = await rg.evaluate(() => (document.body.innerText.match(/code ([A-Z0-9]{6})/) || [])[1]);
  const P = await br.newContext({ viewport: { width: 400, height: 860 } });
  const ps = await P.newPage(); watch(ps, 'poste');
  await ps.goto(B + `live.html?code=${code}&poste=speaker`); await ps.waitForTimeout(3000);
  await rg.evaluate(() => navigator.serviceWorker.ready); await ps.evaluate(() => navigator.serviceWorker.ready);
  await rg.keyboard.press('Space'); await ps.waitForTimeout(800);
  ok('Départ : régie et poste en ligne, aucun bandeau', !(await bar(rg)) && !(await bar(ps)) && await sameAsRegie(ps, rg)(), `poste « ${await label(ps)} » / régie « ${await rgLabel(rg)} »`);

  // 1. Le téléphone perd le réseau
  await P.setOffline(true);
  const tBar = await waitFor(async () => /PAS DE RÉSEAU/.test(await bar(ps)), 5000);
  ok('1. Poste coupé : bandeau « PAS DE RÉSEAU » affiché', tBar != null, tBar != null ? `en ${tBar} ms` : await bar(ps));
  await rg.keyboard.press('Space'); await rg.waitForTimeout(300); await rg.keyboard.press('Space'); await rg.waitForTimeout(500);
  ok('   Régie non gênée (aucun bandeau)', !(await bar(rg)));
  await ps.waitForTimeout(8000);
  await P.setOffline(false);
  const tBack = await waitFor(sameAsRegie(ps, rg), 30000);
  ok('   Réseau revenu : le poste rattrape les tops manqués', tBack != null, tBack != null ? `en ${(tBack / 1000).toFixed(1)} s → ${await label(ps)}` : await label(ps));
  ok('   Bandeau disparu', !(await bar(ps)));

  // 2. La régie perd le réseau
  await A.setOffline(true);
  const tRb = await waitFor(async () => /RÉGIE HORS LIGNE/.test(await bar(rg)), 5000);
  ok('2. Régie coupée : bandeau « RÉGIE HORS LIGNE »', tRb != null, tRb != null ? `en ${tRb} ms` : '');
  await rg.keyboard.press('Space'); await rg.waitForTimeout(300); await rg.keyboard.press('Space'); await rg.waitForTimeout(800);
  const rb = await bar(rg);
  ok('   La régie continue à topper hors ligne', /PRÉSENTATION|START/.test(await rgLabel(rg)), await rgLabel(rg));
  ok('   Le bandeau compte les modifications en attente', /2 modification/.test(rb), rb.slice(0, 120));
  const tMute = await waitFor(async () => /AUCUNE NOUVELLE DE LA RÉGIE/.test(await bar(ps)), 50000);
  ok('   Le poste signale « AUCUNE NOUVELLE DE LA RÉGIE »', tMute != null, tMute != null ? `après ${Math.round(tMute / 1000)} s de plus` : '');
  await A.setOffline(false);
  const tR = await waitFor(sameAsRegie(ps, rg), 30000);
  ok('   Réseau revenu : les tops faits hors ligne arrivent sur le poste', tR != null, tR != null ? `en ${(tR / 1000).toFixed(1)} s → ${await label(ps)}` : await label(ps));
  ok('   Bandeaux disparus (régie et poste)', (await waitFor(async () => !(await bar(rg)) && !(await bar(ps)), 15000)) != null, (await bar(rg)) + ' | ' + (await bar(ps)));
  ok('   Coupure notée dans le journal', await rg.evaluate(() => window.COORDO_LIVE.live.journal.some(e => e.type === 'net')));

  // 3. La régie recharge la page sans réseau
  await A.setOffline(true); await rg.waitForTimeout(1500);
  await rg.keyboard.press('Space'); await rg.waitForTimeout(500);
  const before = await curOf(rg);
  let reloaded = true; try { await rg.reload({ timeout: 15000 }); } catch (e) { reloaded = false; }
  ok('3. Régie rechargée sans réseau : la page s\'ouvre', reloaded);
  const tShow = await waitFor(async () => (await curOf(rg)) === before, 8000);
  ok('   Elle reprend où elle en était (copie de secours)', tShow != null, await rgLabel(rg));
  await rg.keyboard.press('Space'); await rg.waitForTimeout(600);
  const target = await curOf(rg);
  await A.setOffline(false);
  const tR3 = await waitFor(async () => (await curOf(ps)) === target, 40000);
  ok('   Réseau revenu : aucun top perdu, le poste est à jour', tR3 != null, tR3 != null ? `en ${(tR3 / 1000).toFixed(1)} s → ${await label(ps)}` : `poste: ${await label(ps)} / attendu: ${target}`);
  await rg.screenshot({ path: OUT + '/reseau-regie.png' });

  // 4. Le téléphone rouvre la page sans réseau
  await P.setOffline(true); await ps.waitForTimeout(1000);
  let pr = true; try { await ps.reload({ timeout: 15000 }); } catch (e) { pr = false; }
  ok('4. Poste rouvert sans réseau : la page s\'ouvre', pr);
  const tP = await waitFor(async () => (await curOf(ps)) === target, 8000);
  ok('   Il affiche le dernier état reçu + bandeau', tP != null && /PAS DE RÉSEAU/.test(await bar(ps)), await label(ps));
  await ps.screenshot({ path: OUT + '/reseau-poste-hors-ligne.png' });
  await P.setOffline(false);
  ok('   Réseau revenu : de nouveau en direct', (await waitFor(async () => !(await bar(ps)), 30000)) != null);
  await rg.keyboard.press('Space');
  ok('   … et il suit le top suivant', (await waitFor(sameAsRegie(ps, rg), 10000)) != null, await label(ps));

  const realErr = errs.filter(e => !/ERR_INTERNET_DISCONNECTED|WebSocket|net::ERR|Failed to load resource|network-request-failed|offline|Permissions policy violation: unload/i.test(e));
  ok('Aucune erreur console (hors messages réseau pendant les coupures)', realErr.length === 0, realErr.slice(0, 3).join(' | '));
  await br.close(); server.close();
  console.log(res.every(Boolean) ? '\nTOUT EST OK' : '\nÉCHECS : ' + res.filter(x => !x).length);
  process.exit(res.every(Boolean) ? 0 : 1);
})().catch(e => { console.error('PLANTAGE', e); process.exit(1); });
