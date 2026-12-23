// 오프라인 지원: 화면(HTML)과 manifest는 네트워크 우선(앱 이름·새 버전 즉시 반영), 나머지 정적 파일은 캐시 우선
const CACHE = 'beautycycle-v5';
const CORE = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png'];

self.addEventListener('install', (e) => {
  // cache: 'reload' — 브라우저에 남은 예전 파일이 아니라 서버의 최신 파일을 저장
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

function networkFirst(req, key) {
  return fetch(req, { cache: 'no-cache' })
    .then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(key, copy));
      }
      return res;
    })
    .catch(() => caches.match(key));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // 앱이 만든 일정(.ics)을 실제 주소처럼 내려준다 → iPhone이 바로 캘린더 '추가' 화면을 띄움
  if (url.pathname.endsWith('/calendar.ics') && url.searchParams.has('data')) {
    e.respondWith(
      new Response(url.searchParams.get('data'), {
        headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' },
      }),
    );
    return;
  }

  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, './index.html'));
    return;
  }
  if (url.pathname.endsWith('/manifest.webmanifest')) {
    e.respondWith(networkFirst(req, req));
    return;
  }

  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
