const CACHE = 'rjd-cafe-offline-v4';
const CORE = ['./', './index.html', './style.css', './script.js', './manifest.json'];
const IMAGES = [
  "./images/Amirecano.png",
  "./images/Tea.png",
  "./images/blue.png",
  "./images/cappuccino.png",
  "./images/caramel.png",
  "./images/cold1.png",
  "./images/cold2.png",
  "./images/cold3.png",
  "./images/cold4.png",
  "./images/cold5.png",
  "./images/cold6.png",
  "./images/cold8.png",
  "./images/green.png",
  "./images/latte.png",
  "./images/lemon.png",
  "./images/logo.png",
  "./images/shop-logo.png",
  "./images/mocha.png",
  "./images/nato.png",
  "./images/red.png",
  "./images/silde3.jpg",
  "./images/slide11.png",
  "./images/slide3.jpg",
  "./images/violate.png",
  "./images/white.png"
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url, {cache:'reload'})));
    await Promise.allSettled(IMAGES.map(url => cache.add(new Request(url, {cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith('rjd-cafe-offline-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data !== 'CHECK_OFFLINE' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(IMAGES.map(async url => { if (!(await cache.match(url))) await cache.add(url); }));
    const entries = await Promise.all([...CORE, ...IMAGES].map(url => cache.match(url)));
    event.ports[0].postMessage({ready: entries.every(Boolean)});
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok) await cache.put(req, response.clone());
      return response;
    } catch {
      return (await cache.match(req)) || (req.mode === 'navigate' ? await cache.match('./index.html') : null) || Response.error();
    }
  })());
});
