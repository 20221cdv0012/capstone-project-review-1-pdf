const CACHE = 'mini-swayam-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/script.js',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('fetch', e => {
  // try network first for API, else fallback to cache
  const req = e.request;
  if (req.url.includes('/api/')) {
    e.respondWith(fetch(req).catch(()=>caches.match('/index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(resp => {
    if (req.method === 'GET' && resp && resp.status === 200) {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return resp;
  }).catch(()=>caches.match('/index.html'))));
});
