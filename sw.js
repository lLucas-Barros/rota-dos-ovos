const CACHE = 'rota-ovos-v57';
const ARQUIVOS = ["./", "index.html", "manifest.json", "icone-180.png", "icone-192.png", "icone-512.png", "admin.html", "admin-manifest.json", "admin-180.png", "admin-192.png", "admin-512.png", "xlsx.js", "exceljs.min.js", "jspdf.umd.min.js", "jspdf.plugin.autotable.min.js", "leaflet.js", "leaflet.css"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
const RUAS = 'mapa-ruas';
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== RUAS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
let podar = 0;
function ruas(e){ // pedaços do mapa: guarda para abrir rápido e sem sinal
  return caches.open(RUAS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(resp => {
    if(resp.ok || resp.type === 'opaque'){ c.put(e.request, resp.clone()); if(++podar % 50 === 0) c.keys().then(ks => { if(ks.length > 4000) ks.slice(0, ks.length - 3500).forEach(k => c.delete(k)); }); }
    return resp;
  }))).catch(() => new Response('', {status: 504}));
}
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  if(new URL(e.request.url).hostname === 'tile.openstreetmap.org'){ e.respondWith(ruas(e)); return; }
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request).then(resp => {
    if(resp.ok && new URL(e.request.url).origin === location.origin){ const copia = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return resp;
  }).catch(() => caches.match(new URL(e.request.url).pathname.endsWith('admin.html') ? 'admin.html' : 'index.html'))));
});
