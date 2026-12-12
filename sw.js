// A cada versão nova do app, troque o número abaixo: é ele que faz aparecer o aviso "Atualizar agora".
const CACHE_NAME = 'agenda-ep-v1.22.2';
const EXT_OK = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
const APP_SHELL = ['./', './index.html', './firebase-config.js', './manifest.json', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Rede primeiro (sempre a versão mais nova com internet); sem internet, usa a cópia guardada.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Banco de dados e login (Firebase) nunca passam pelo cache
  if (url.origin !== self.location.origin && !EXT_OK.includes(url.hostname)) return;
  event.respondWith(
    fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
  );
});

// Notificações (enviadas pelo script do Google via Firebase Cloud Messaging)
self.addEventListener('push', (event) => {
  let j = {};
  try { j = event.data ? event.data.json() : {}; } catch (e) { j = { data: { title: 'Agenda EP', body: event.data ? event.data.text() : '' } }; }
  const n = j.notification || {}, d = j.data || {};
  const title = n.title || d.title || 'Agenda EP';
  const opts = { body: n.body || d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag || n.tag || undefined, renotify: !!(d.tag || n.tag), data: { url: d.url || (j.fcmOptions && j.fcmOptions.link) || './' } };
  event.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
