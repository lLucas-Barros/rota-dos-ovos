const CACHE = 'rota-ovos-v35';
const ARQUIVOS = ["./", "index.html", "manifest.json", "icone-180.png", "icone-192.png", "icone-512.png", "admin.html", "admin-manifest.json", "admin-180.png", "admin-192.png", "admin-512.png", "xlsx.js", "exceljs.min.js", "jspdf.umd.min.js", "jspdf.plugin.autotable.min.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request).then(resp => {
    if(resp.ok && new URL(e.request.url).origin === location.origin){ const copia = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return resp;
  }).catch(() => caches.match(new URL(e.request.url).pathname.endsWith('admin.html') ? 'admin.html' : 'index.html'))));
});
