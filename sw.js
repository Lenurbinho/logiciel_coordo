/* =====================================================================
   COORDO — copie hors connexion (service worker)
   Le navigateur garde une copie des pages du logiciel et de Firebase :
   une page de régie ou de poste se rouvre même sans réseau.
   - Fichiers du logiciel : on prend toujours la version en ligne si le réseau répond
     (les mises à jour arrivent tout de suite), sinon la copie gardée.
   - Bibliothèques externes (Firebase, QR code) : versions figées, copie gardée en priorité.
   - La base Firebase elle-même n'est jamais mise en copie (données en direct).
   Ne fonctionne que sur un site web (GitHub Pages), pas en double-cliquant sur le fichier.
   ===================================================================== */
const CACHE = 'coordo-v1';
const SHELL = ['./', 'index.html', 'live.html', 'css/style.css', 'css/live.css',
  'js/app.js', 'js/demo.js', 'js/xlsx.js', 'js/live.js', 'js/firebase-config.js'];
const LIBS = [
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js',
  'https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
];
const NET_TIMEOUT = 4000; // au-delà, on sert la copie gardée

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.concat(LIBS).map(u => fetch(u, { cache: 'no-cache' }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) { e.respondWith(networkFirst(req)); return; }
  if (LIBS.includes(url.href)) { e.respondWith(cacheFirst(req)); return; }
  // tout le reste (base Firebase, connexion…) : pas touché
});

async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, ko) => setTimeout(() => ko(new Error('lent')), NET_TIMEOUT))]);
    if (r && r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    // live.html?code=…&poste=… → copie de live.html
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('live.html') : null);
    if (hit) return hit;
    throw err;
  }
}
async function cacheFirst(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req.url);
  if (hit) return hit;
  const r = await fetch(req);
  if (r && r.ok) c.put(req.url, r.clone());
  return r;
}
