// Service Worker — אוגדן דרישות סביבתיות
// גרסה: 1.0  |  מטמן את כל הקבצים לעבודה אופליין

const CACHE = 'env-checklist-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-maskable.svg'
];

// התקנה — מטמן את כל הנכסים
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// הפעלה — מוחק גרסאות ישנות של המטמון
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// בקשות רשת — Cache First (עדיפות למטמון, גיבוי לרשת)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // מטמן תגובות חיוביות בלבד
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached); // אם הרשת נכשלת, החזר מהמטמון
    })
  );
});
