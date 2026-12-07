/*
 * Oracle RMS — Service Worker
 *
 * Strategy:
 *  - App shell (HTML/JS/CSS): Network-first, fall back to cache
 *    This ensures users always get the latest code after a deploy.
 *  - API calls (/api/*): Never cached — always go to network
 *  - Static assets (images, fonts): Cache-first with network fallback
 *
 * On every new deploy the CACHE_VERSION changes automatically via
 * the build timestamp injected at the top. Old caches are deleted on activate.
 */

// ── Version — update this to bust cache on every deploy ──────
// Using a timestamp so it's unique on every deploy
const CACHE_VERSION  = 'crm-v__BUILD_TS__';   // replaced by build; fallback below
const CACHE_NAME     = (typeof __BUILD_TS__ !== 'undefined')
  ? `crm-v${__BUILD_TS__}`
  : `crm-v${Date.now()}`;                     // safe fallback

const APP_SHELL_URLS = ['/', '/index.html', '/manifest.json', '/logo.png'];

// ── Install ───────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  // Skip waiting so the new SW activates immediately
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .catch(() => {})   // don't fail install if one resource is missing
  );
});

// ── Activate ──────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)   // delete ALL old caches
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())         // take control of all open tabs
  );
});

// ── Fetch ─────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Non-GET requests → pass through, never cache
  if (request.method !== 'GET') return;

  // 2. API calls → always network, never cache
  if (url.pathname.startsWith('/api/') || url.hostname !== self.location.hostname) return;

  // 3. HTML / JS / CSS (app shell) → Network-first
  //    If network fails → serve from cache (offline shell)
  //    If network succeeds → update cache silently
  const isAppShell = url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js')   ||
    url.pathname.endsWith('.css');

  if (isAppShell) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, clone))
              .catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request)
            .then((cached) => cached || caches.match('/index.html'))
        )
    );
    return;
  }

  // 4. Static assets (images, fonts, icons) → Cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => {});
        }
        return response;
      }).catch(() => cached);
    })
  );
});

// ── Message: force update from app ───────────────────────────
// Called by the app when a new SW is waiting: postMessage({type:'SKIP_WAITING'})
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
