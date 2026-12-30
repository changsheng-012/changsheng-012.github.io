// Keep only the public portfolio and the precise static assets its demos use.
// Personal files, imports, analytics, API calls and other repositories bypass this worker.
const CACHE = 'raj-portfolio-static-v1';
const HOME = new URL('./', self.registration.scope);
const DEMOS = ['satya-netra', 'biosphere', 'cutpath', 'maillens-spam-filter', 'retest-ledger', 'switchyard'];
const DOCUMENTS = new Set(['', ...DEMOS.map(name => name + '/')]);
const FILES = new Set([
  'Raj_Patel_CV.pdf', 'Raj_Patel_Portfolio.zip', 'biosphere/app.js', 'biosphere/engine.js', 'biosphere/style.css',
  'maillens-spam-filter/app.js', 'maillens-spam-filter/filter.js',
  'maillens-spam-filter/style.css', 'maillens-spam-filter/model.json',
  'retest-ledger/src/app.js', 'retest-ledger/src/ledger.js',
  'retest-ledger/src/sample.js', 'retest-ledger/src/style.css'
]);

function save(cache, key, response) {
  if (response.status !== 200 || response.redirected || response.type !== 'basic') return;
  const type = response.headers.get('content-type') || '';
  if (key.endsWith('/') !== type.includes('text/html')) return;
  return cache.put(key, response).catch(() => {});
}

// A first visit is complete before installation. Warm the home, public PDF and fallback download.
// Nothing on screen waits for storage or for either request.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const essentials = ['', 'Raj_Patel_CV.pdf'];
    if (!self.navigator.connection?.saveData) essentials.push('Raj_Patel_Portfolio.zip');
    await Promise.allSettled(essentials.map(async path => {
      const url = new URL(path, HOME).href;
      const response = await fetch(url, {cache:'no-cache', signal:AbortSignal.timeout(8000)});
      await save(cache, url, response);
    }));
  })().catch(() => {}));
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== HOME.origin || !url.pathname.startsWith(HOME.pathname)
      || req.headers.has('range') || req.headers.has('authorization')) return;
  const path = url.pathname.slice(HOME.pathname.length).replace(/(^|\/)index\.html$/, '$1');
  if (!DOCUMENTS.has(path) && !FILES.has(path)) return;
  if (url.search && !/^\?v=[a-zA-Z0-9.-]+$/.test(url.search)) return;

  const key = new URL(path, HOME).href;
  const opened = caches.open(CACHE).catch(() => null);
  const cached = opened.then(cache => cache?.match(key)).catch(() => null);
  const online = fetch(req);
  // Clone before a response body can be consumed. Keep updates alive even
  // when the visitor has already received the saved copy on a slow network.
  event.waitUntil(online.then(response => {
    const copy = response.clone();
    return opened.then(cache => cache && save(cache, key, copy));
  }).catch(() => {}));
  event.respondWith((async () => {
    const timeout = new Promise(resolve => setTimeout(resolve, 2500, null));
    const fast = await Promise.race([online.catch(() => null), timeout]);
    if (fast?.ok) return fast;
    const previous = await cached;
    if (previous) return previous;
    if (!DOCUMENTS.has(path) || !path || req.mode !== 'navigate') return fast || online;
    // The visitor may have saved the homepage but never opened this demo.
    // Give them the bundled edition even if the demo's server is unreachable.
    const archive = new URL('Raj_Patel_Portfolio.zip', HOME).href;
    const cache = await opened;
    const saved = await cache?.match(archive);
    if (!saved) return fast || online;
    const blob = await saved.blob();
    const localURL = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <link rel="icon" href="data:,"><title>Open the offline demo · Raj Patel</title>
      <style>body{max-width:32rem;margin:12vh auto;padding:1.5rem;color:#142143;font:1.15rem/1.5 system-ui}
      a{color:#2343c9;display:inline-block;margin-right:1em;padding:.5em 0}</style>
      <h1>This demo is taking too long</h1><p>The full portfolio is saved in this browser.
      Download the ZIP, extract it and open the HTML file to try all five demos offline.</p>
      <a href="${localURL}" download="Raj_Patel_Portfolio.zip">Download offline copy</a>
      <a href="${HOME}#work">Back to projects</a></html>`,
      {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  })());
});
