#!/usr/bin/env node
/* =====================================================================
   Vérifie un fichier d'événement Coordo (.json) AVANT de le livrer.
   Usage :  node outils/verifier-evenement.js evenements/mon-evenement.json [dossier-captures]

   1. Contrôles du fichier : références (routines, zones, postes), paliers de 15",
      heures manquantes, champs inconnus.
   2. Ouverture dans le vrai logiciel (Chromium / Playwright) : conducteur calculé,
      chevauchements, contraintes fixes, passage en LIVE (régie + un poste),
      erreurs console, captures d'écran.
   Code de sortie : 0 = OK (éventuellement avec avertissements), 1 = erreur bloquante.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
if (!file) { console.error('Usage : node outils/verifier-evenement.js <fichier.json> [dossier-captures]'); process.exit(1); }
const outDir = process.argv[3] || path.join(path.dirname(path.resolve(file)), 'captures');
const ROOT = path.resolve(__dirname, '..');

const errors = []; const warns = [];
const pad = n => String(n).padStart(2, '0');
const fmtT = s => s == null ? '—' : pad(Math.floor(s / 3600) % 24) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);

let data;
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); }
catch (e) { console.error('❌ JSON illisible : ' + e.message); process.exit(1); }

/* ---------- 1. Contrôles statiques ---------- */
const DEF_POSTES = ['dj', 'speaker', 'ecran', 'lumiere', 'tv', 'marketing'];
const DEF_ZONES = ['piste', 'c1', 'c2'];
const DEF_ROUTINES = ['reg', 'int-serie', 'int-finale', 'concours', 'aucune'];
const CATS = ['autre', 'partenaires', 'tunnel', 'animation', 'ceremonie', 'protocole', 'alerte', 'technique'];
const KINDS = ['presentation', 'startlist', 'lineup', 'resultat', 'autre'];
const ITEM_KEYS = ['id', 'type', 'name', 'naming', 'time', 'chain', 'dur', 'routine', 'zone', 'fixed', 'priority', 'wavelight', 'notes', 'cues', 'category', 'athletes', 'essaiSec', 'noEnd'];

if (!data.event || !data.event.name) errors.push('« event.name » manquant (nom de l\'événement).');
if (data.event && data.event.date && !/^\d{4}-\d{2}-\d{2}$/.test(data.event.date)) errors.push('« event.date » doit être au format AAAA-MM-JJ.');
const postes = (data.postes && data.postes.length ? data.postes.map(p => p.id) : DEF_POSTES);
const zones = (data.zones && data.zones.length ? data.zones.map(z => z.id) : DEF_ZONES);
const routines = (data.routines && data.routines.length ? data.routines.map(r => r.id) : DEF_ROUTINES);
const q15 = (v, what) => { if (typeof v === 'number' && v % 15 !== 0) errors.push(`${what} : ${v} s n'est pas un multiple de 15".`); };

(data.routines || []).forEach(r => {
  ['before', 'after'].forEach(part => (r[part] || []).forEach(s => {
    q15(s.dur, `Routine « ${r.name} » étape « ${s.label} »`);
    if (s.kind && !KINDS.includes(s.kind)) warns.push(`Routine « ${r.name} » : type d'étape inconnu « ${s.kind} ».`);
    Object.keys(s.cues || {}).forEach(k => { if (!postes.includes(k)) errors.push(`Routine « ${r.name} » : poste inconnu « ${k} ».`); });
  }));
  Object.keys(r.main || {}).forEach(k => { if (!postes.includes(k)) errors.push(`Routine « ${r.name} » (épreuve) : poste inconnu « ${k} ».`); });
});
if (!Array.isArray(data.items) || !data.items.length) errors.push('Aucun élément dans « items ».');
(data.items || []).forEach((it, i) => {
  const n = `Élément ${i + 1} « ${it.name || '(sans nom)'} »`;
  Object.keys(it).forEach(k => { if (!ITEM_KEYS.includes(k)) warns.push(`${n} : champ « ${k} » ignoré par le logiciel.`); });
  if (!['course', 'concours', 'bloc'].includes(it.type)) errors.push(`${n} : type « ${it.type} » invalide (course / concours / bloc).`);
  if (!it.name) errors.push(`${n} : nom manquant.`);
  if (i === 0 && (it.time == null || it.chain)) errors.push(`${n} : le premier élément doit avoir une heure fixe.`);
  if (it.time != null && (typeof it.time !== 'number' || it.time < 0 || it.time >= 86400)) errors.push(`${n} : « time » doit être un nombre de secondes depuis minuit.`);
  q15(it.time, n + ' heure'); q15(it.dur, n + ' durée');
  if (it.type !== 'bloc' && it.routine && !routines.includes(it.routine)) errors.push(`${n} : routine inconnue « ${it.routine} ».`);
  if (it.type !== 'bloc' && it.zone && !zones.includes(it.zone)) errors.push(`${n} : zone inconnue « ${it.zone} ».`);
  if (it.type === 'bloc' && it.category && !CATS.includes(it.category)) errors.push(`${n} : catégorie inconnue « ${it.category} ».`);
  if (it.priority && !['essentiel', 'secondaire', 'sacrifiable'].includes(it.priority)) errors.push(`${n} : priorité « ${it.priority} » invalide.`);
  if (it.fixed && it.priority && it.priority !== 'essentiel') warns.push(`${n} : contrainte FIXE mais priorité « ${it.priority} » (incohérent ?).`);
  if (it.fixed && (it.chain || it.time == null)) errors.push(`${n} : une contrainte FIXE doit avoir une heure, pas être enchaînée.`);
  Object.keys(it.cues || {}).forEach(k => { if (!postes.includes(k)) errors.push(`${n} : poste inconnu « ${k} » dans les consignes.`); });
});

/* ---------- 2. Test dans le vrai logiciel ---------- */
(async () => {
  if (errors.length) return finish(null);
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { warns.push('Playwright absent : test navigateur sauté.'); return finish(null); }
  fs.mkdirSync(outDir, { recursive: true });
  const http = require('http');
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const BASE = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 1000 }, serviceWorkers: 'block' });
  const consoleErr = [];
  const ev = JSON.parse(JSON.stringify(data)); delete ev.retex; ev.id = 'everif'; ev.liveCode = 'VERIF1';
  await ctx.addInitScript(d => {
    if (localStorage.getItem('verif.ok')) return;
    localStorage.setItem('verif.ok', '1');
    localStorage.setItem('coordo.ev.everif', JSON.stringify(d));
    localStorage.setItem('coordo.lib', JSON.stringify([{ id: 'everif', name: d.event.name, date: d.event.date, lieu: d.event.lieu, count: 0, updated: Date.now() }]));
    localStorage.setItem('coordo.ui', JSON.stringify({ tab: 'conducteur', view: 'tous', hideEmpty: false }));
  }, ev);
  // Toujours en mode local : la vérification n'écrit jamais dans la vraie base Firebase.
  await ctx.route('**/js/firebase-config.js', r => r.fulfill({ contentType: 'text/javascript', body: 'window.COORDO_FIREBASE = null;' }));
  const watch = p => { p.on('console', m => { if (m.type() === 'error') consoleErr.push(m.text()); }); p.on('pageerror', e => consoleErr.push(String(e))); };
  const url = p => BASE + p;

  const page = await ctx.newPage(); watch(page);
  await page.goto(url('index.html') + '#e=everif'); await page.waitForTimeout(600);
  const res = await page.evaluate(() => {
    const S = window.COORDO.state; if (!S) return null;
    const { rows, times } = window.COORDO.buildRows();
    const name = id => (S.items.find(i => i.id === id) || {}).name;
    return {
      nItems: S.items.length, nEpreuves: S.items.filter(i => i.type !== 'bloc').length,
      nBlocs: S.items.filter(i => i.type === 'bloc').length, nRows: rows.length,
      start: rows.length ? rows[0].t : null, end: rows.reduce((a, r) => Math.max(a, r.t + (r.dur || 0)), 0),
      clashes: rows.filter(r => r.clash).map(r => ({ t: r.t, label: r.label, of: name(r.itemId), with: r.clashWith, s: r.clash })),
      gaps: rows.filter(r => r.endGap).map(r => ({ of: name(r.itemId), t: r.t, off: r.endOfficial, gap: r.endGap })),
      essais: rows.filter(r => r.kind === 'essai').length,
      fixed: rows.filter(r => r.fixed && r.main).map(r => ({ t: r.t, label: r.label })),
      noTime: S.items.filter(i => times[i.id] == null).map(i => i.name),
      plan: window.COORDO.livePlan().rows.length,
    };
  });
  await page.screenshot({ path: path.join(outDir, 'conducteur.png'), fullPage: true });
  if (!res) { errors.push('Le logiciel n\'a pas pu ouvrir l\'événement.'); await browser.close(); server.close(); return finish(null); }
  res.noTime.forEach(n => errors.push(`« ${n} » n'a pas d'heure calculable (premier élément enchaîné ?).`));

  // Passage en LIVE : régie puis poste speaker
  await page.evaluate(() => localStorage.setItem('coordo.liveplan.everif', JSON.stringify(window.COORDO.livePlan())));
  const regie = await ctx.newPage(); watch(regie);
  await regie.goto(url('live.html') + '?regie=1&e=everif'); await regie.waitForTimeout(1200);
  await regie.screenshot({ path: path.join(outDir, 'regie.png') });
  if (/Aucun conducteur reçu/.test(await regie.textContent('body'))) errors.push('La régie n\'a pas reçu le conducteur.');
  const poste = await ctx.newPage(); watch(poste);
  await poste.setViewportSize({ width: 400, height: 860 });
  await poste.goto(url('live.html') + '?code=VERIF1&poste=speaker&e=everif'); await poste.waitForTimeout(1200);
  await poste.screenshot({ path: path.join(outDir, 'poste-speaker.png') });
  if (/En attente de la régie/.test(await poste.textContent('body'))) errors.push('Le poste Speaker ne reçoit rien de la régie.');
  await browser.close(); server.close();
  consoleErr.forEach(e => errors.push('Erreur console : ' + e));
  finish(res);
})().catch(e => { errors.push('Test navigateur interrompu : ' + e.message); finish(null); });

function finish(r) {
  console.log('=== Vérification : ' + file + ' ===');
  if (data.event) console.log(`Événement : ${data.event.name || '?'} — ${data.event.date || 'date ?'} — ${data.event.lieu || 'lieu ?'}`);
  if (r) {
    console.log(`Éléments : ${r.nItems} (${r.nEpreuves} épreuves, ${r.nBlocs} blocs) → ${r.nRows} lignes de conducteur, ${r.plan} tops en live`);
    console.log(`Amplitude : ${fmtT(r.start)} → ${fmtT(r.end)}`);
    console.log(`Contraintes FIXES (${r.fixed.length}) :` + (r.fixed.length ? '' : ' aucune'));
    r.fixed.forEach(f => console.log(`  • ${fmtT(f.t)}  ${f.label}`));
    console.log(`Chevauchements (${r.clashes.length}) :` + (r.clashes.length ? '' : ' aucun'));
    r.clashes.forEach(c => console.log(`  ⚠ ${fmtT(c.t)}  ${c.label}${c.of && c.of !== c.label ? ' (' + c.of + ')' : ''} — empiète de ${c.s}" sur « ${c.with} »`));
    if (r.essais) console.log(`Lignes « fin d'essai » (longueur / triple) : ${r.essais}`);
    console.log(`Fins de concours calculées ≠ horaire officiel (${r.gaps.length}) :` + (r.gaps.length ? '' : ' aucune'));
    r.gaps.forEach(g => console.log(`  ⚠ ${g.of} : fin calculée ${fmtT(g.t)}, horaire officiel ${fmtT(g.off)} → ${g.gap > 0 ? '+' : '−'}${Math.floor(Math.abs(g.gap) / 60)}'${String(Math.abs(g.gap) % 60).padStart(2, '0')}"`));
    console.log('Captures : ' + outDir);
  }
  warns.forEach(w => console.log('⚠ ' + w));
  errors.forEach(e => console.log('❌ ' + e));
  console.log(errors.length ? `\nRÉSULTAT : ${errors.length} erreur(s) à corriger.` : '\nRÉSULTAT : OK' + (warns.length ? ` (${warns.length} avertissement(s))` : ''));
  process.exit(errors.length ? 1 : 0);
}
