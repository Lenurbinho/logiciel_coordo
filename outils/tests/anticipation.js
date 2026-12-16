/* Test automatique de l'anticipation des tops (boutons 30" / 15" / 5" / 3"), sur le simulateur
   Firebase. Même installation que verrou-regie.js ; lancer :
     npx firebase emulators:exec --project demo-coordo --only database,auth "node <dépôt>/outils/tests/anticipation.js <dépôt> /tmp" */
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
  const L = p => p.evaluate(() => ({ cur: window.COORDO_LIVE.live.cur, curStart: window.COORDO_LIVE.live.curStart, arm: window.COORDO_LIVE.live.arm }));
  const waitFor = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await new Promise(r => setTimeout(r, 50)); } return null; };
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
  await rg.keyboard.press('Space'); await rg.waitForTimeout(800);
  const c0 = (await L(rg)).cur;

  // 1. Décompte 5" → TOP automatique
  ok('Les 4 boutons 30" 15" 5" 3" sont présents', (await rg.$$('[data-arm]')).length === 4);
  await rg.click('[data-arm="5"]'); await rg.waitForTimeout(700);
  const btn = await rg.textContent('#btn-go');
  ok('Régie : le gros bouton affiche le décompte', /TOP dans [45]/.test(btn), btn);
  const pTxt = await ps.evaluate(() => document.getElementById('ps-main').innerText.replace(/\s+/g, ' '));
  ok('Poste : « TOP DANS » affiché en grand', /TOP DANS [345]/.test(pTxt), pTxt.slice(0, 60));
  await ps.screenshot({ path: OUT + '/anticip-poste.png' }); await rg.screenshot({ path: OUT + '/anticip-regie.png' });
  const armAt = (await L(rg)).arm.at;
  const t = await waitFor(async () => (await L(rg)).cur === c0 + 1, 8000);
  const l1 = await L(rg);
  ok('À zéro, le TOP part tout seul', t != null, t != null ? `après ${(t / 1000 + 0.7).toFixed(1)} s` : '');
  ok('Heure du top = fin exacte du décompte', l1.curStart === armAt, `écart ${l1.curStart - armAt} ms`);
  ok('Le poste suit', (await waitFor(async () => (await L(ps)).cur === c0 + 1 && !(await L(ps)).arm, 3000)) != null);
  ok('Le bouton redevient « TOP ▶ »', /TOP ▶/.test(await rg.textContent('#btn-go')));

  // 2. Décompte 15" puis barre d'espace → top tout de suite
  await rg.click('[data-arm="15"]'); await rg.waitForTimeout(1000);
  await rg.keyboard.press('Space'); await rg.waitForTimeout(400);
  const l2 = await L(rg);
  ok('Pendant le décompte, TOP = tout de suite', l2.cur === c0 + 2 && !l2.arm);
  await rg.waitForTimeout(15000);
  ok('… et pas de 2e top à la fin du décompte interrompu', (await L(rg)).cur === c0 + 2);

  // 3. Décompte 30" puis Échap → annulé
  await rg.click('[data-arm="30"]'); await rg.waitForTimeout(1000);
  ok('Bouton « Annuler le décompte » visible', await rg.isVisible('#arm-cancel'));
  await rg.keyboard.press('Escape'); await rg.waitForTimeout(800);
  ok('Échap annule le décompte (régie et poste)', !(await L(rg)).arm && !(await L(ps)).arm && (await L(rg)).cur === c0 + 2);

  // 4. Changer d'avis : 15" puis 3"
  await rg.click('[data-arm="15"]'); await rg.waitForTimeout(500); await rg.click('[data-arm="3"]');
  const t4 = await waitFor(async () => (await L(rg)).cur === c0 + 3, 6000);
  ok('Changer de bouton relance le décompte (3" au lieu de 15")', t4 != null && t4 < 4500, t4 != null ? `${(t4 / 1000).toFixed(1)} s` : '');

  // 5. Journal
  ok('Le journal note les tops anticipés', await rg.evaluate(() => window.COORDO_LIVE.live.journal.filter(e => e.type === 'top' && e.anticip).length === 2));
  const realErr = errs.filter(e => !/Permissions policy violation: unload/.test(e));
  ok('Aucune erreur console', realErr.length === 0, realErr.slice(0, 3).join(' | '));
  await br.close(); server.close();
  console.log(res.every(Boolean) ? '\nTOUT EST OK' : '\nÉCHECS : ' + res.filter(x => !x).length);
  process.exit(res.every(Boolean) ? 0 : 1);
})().catch(e => { console.error('PLANTAGE', e); process.exit(1); });
