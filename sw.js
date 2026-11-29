/* 군종교구 성당 앱 - 오프라인 대비용 서비스 워커
 * - 홈페이지 파일: 항상 인터넷에서 새로 받고, 끊겼을 때만 저장본을 보여줌
 * - 글꼴: 한 번 받으면 저장본 사용
 * - 공지·미사 시간(구글 스크립트)은 건드리지 않음 (홈페이지가 따로 저장해 둠)
 */
const CACHE = 'chapel-v67';
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/favicon.svg'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 미사 자료(PPT·PDF)는 저장하지 않고 바로 받기
  if (url.origin === self.location.origin && /\.(pptx|pdf)$/i.test(url.pathname)) return;

  // 같은 사이트 파일: 인터넷 먼저, 실패하면 저장본
  if (url.origin === self.location.origin) {
    e.respondWith(
      // 브라우저 임시 저장본을 건너뛰고 항상 서버에 새 버전이 있는지 확인
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((hit) => hit || (req.mode === 'navigate' ? caches.match('/') : undefined)))
    );
    return;
  }

  // 글꼴: 저장본 먼저
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  }
});

/* 신부님 휴대폰 알림(푸시): Firebase가 보내는 data { title, body, url } 를 알림으로 띄움 */
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  const data = d.data || d || {};
  const n = d.notification || {};
  const title = data.title || n.title || '군종교구 성당';
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || n.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: data.tag || 'chapel-admin',
    renotify: true,
    data: { url: data.url || '/admin/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/admin/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith(self.location.origin) && 'focus' in c) { c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
