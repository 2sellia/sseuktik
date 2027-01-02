/* 슥틱 · SSEUKTIK — 초경량 PWA Service Worker (v1 · 2027-01-01 · r76 모듈 6종 프리캐시 · embed.html 은 제외)
 *
 * [캐시 독성 0 원칙]
 *  1. GET 이외(POST/PUT/PATCH/DELETE)는 가로채지 않는다 → 브라우저 기본 네트워크 패스스루.
 *  2. Supabase(*.supabase.co) · Turnstile(challenges.cloudflare.com) · 모든 교차 출처는
 *     Cache Storage 를 일절 거치지 않고 네트워크 패스스루.
 *  3. index.html · admin.html · 모든 내비게이션(HTML 문서)은 network-first.
 *     항상 최신 배포본을 받고, 네트워크 실패(오프라인)일 때만 캐시 폴백.
 *  4. 같은 출처 정적 자산(app.css·*.js·skins·icons·bgm 등)도 network-first.
 *     (매 배포마다 같은 파일명이 바뀌므로 cache-first 금지 = 낡은 화면 독성 방지)
 *  5. 캐시 저장은 status 200 · type 'basic' · Range 아님 인 GET 응답의 복사본만.
 *  6. 오프라인 폴백용 캐시는 'sseuk-sw-*' 한 곳 + 최대 80개, 셸 파일은 정리 대상에서 보존.
 */
/* r77.7: CACHE v3 · 프리캐시 './' + docKey '/' 정규화 + redirected 응답 저장 차단 + networkFirst 10s 레이스 */
'use strict';

const CACHE = 'sseuk-sw-v7'; /* r80.2: 10대 방 글자 밀림 수정 — v6→v7 (새 index.html 캐시 무효화 · activate 가 구 캐시 삭제) */
const MAX_ENTRIES = 80;
const NET_TIMEOUT_MS = 10000; /* r77.7: network-first 레이스 타임아웃(느린 망 10초 무한 대기 차단) */

/* install 때 미리 받아 두는 최소 셸(오프라인 첫 부팅 보장용). 실패해도 설치는 진행. */
const PRECACHE = [
  './', /* r77.7: './index.html' 은 307 → '/' 리다이렉트라 redirected 응답이 캐시에 들어갔음 — 루트 '/' 를 직접 프리캐시 */
  './manifest.webmanifest',
  /* r77.2: 공식 앱 아이콘 #4 적용 — 캐시 버스트 ?v=icon4 */
  './icon-180.png?v=icon4',
  './icon-192.png?v=icon4',
  /* r76.3: admin.html · icon-512.png(165KB) 프리캐시 제거 — 첫 방문 중복 다운로드 절감 */
  /* r74.6: 3대 모듈 프리캐시(ux-packs · quality-helpers · bundle-safety) */
  './ux-packs.js',
  './quality-helpers.js',
  './bundle-safety.js',
  /* r75: i18n-pack · viral-kit 프리캐시 · r76: r78 타격음 매니페스트 */
  './i18n-pack.js',
  './i18n-data-overlay.js', /* r80.0: EN/JA 데이터 팩 695 문자열 브리지 */
  './sfx-packs-extra.js',
  './viral-kit.js'
];

/* 절대 캐시하지 않는 호스트(방어용 이중 잠금 — 보통은 교차 출처라 먼저 걸러진다) */
const NEVER_CACHE_HOSTS = [
  'supabase.co',
  'supabase.in',
  'challenges.cloudflare.com'
];

/* 절대 캐시하지 않는 경로 패턴(API·인증·RPC·스토리지 등) */
const NEVER_CACHE_PATHS = [
  /\/rest\//i,
  /\/auth\//i,
  /\/rpc\//i,
  /\/functions\//i,
  /\/realtime\//i,
  /\/storage\//i
];

/* 캐시 정리 시 보존할 핵심 셸 */
const KEEP_PATTERN = /\/(index|admin)\.html$|\/$|\/manifest\.webmanifest$|\/icon-(180|192|512)\.png$/; /* r77.7: 루트 '/' 셸 보존 */

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(function (u) {
      return cache.add(u).catch(function () { /* 개별 실패 무시 */ }); /* r76.3: HTTP 캐시 재사용(첫 방문 중복 다운로드 제거) */
    }));
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) {
      return k.indexOf('sseuk-sw-') === 0 && k !== CACHE;
    }).map(function (k) {
      return caches.delete(k);
    }));
    if (self.clients && self.clients.claim) await self.clients.claim();
  })());
});

/* 새 SW 를 기다리지 않고 바로 적용하고 싶을 때: page → sw.postMessage('SKIP_WAITING') */
self.addEventListener('message', function (event) {
  var d = event.data;
  if (d === 'SKIP_WAITING' || (d && d.type === 'SKIP_WAITING')) {
    self.skipWaiting();
  }
});

function isNeverCache(url) {
  var host = url.hostname.toLowerCase();
  for (var i = 0; i < NEVER_CACHE_HOSTS.length; i++) {
    var h = NEVER_CACHE_HOSTS[i];
    if (host === h || host.slice(-(h.length + 1)) === '.' + h) return true;
  }
  for (var j = 0; j < NEVER_CACHE_PATHS.length; j++) {
    if (NEVER_CACHE_PATHS[j].test(url.pathname)) return true;
  }
  return false;
}

function isHtmlRequest(req, url) {
  if (url.pathname.charAt(url.pathname.length - 1) === '/') return true;
  if (/\.html?$/i.test(url.pathname)) return true;
  if (req.mode === 'navigate') return true;
  if (req.destination === 'document' || req.destination === 'iframe') return true;
  var accept = req.headers.get('accept') || '';
  return accept.indexOf('text/html') !== -1;
}

/* 문서 캐시 키: 쿼리(?q= 친구 비교 등)를 떼고 경로만. '/' → '/index.html' 로 정규화해
   install 프리캐시('./index.html')와 같은 칸을 쓴다. */
function docKey(url) {
  var p = url.pathname;
  /* r77.7: '/index.html' → '/' 로 정규화해 install 프리캐시('./' = '/')와 같은 칸을 쓴다. */
  if (p.slice(-11) === '/index.html') p = p.slice(0, -10) || '/';
  return new Request(url.origin + p);
}

function assetKey(url) {
  return new Request(url.origin + url.pathname + url.search);
}

async function trimCache(cache) {
  try {
    var keys = await cache.keys();
    if (keys.length <= MAX_ENTRIES) return;
    var excess = keys.length - MAX_ENTRIES;
    for (var i = 0; i < keys.length && excess > 0; i++) {
      var path = new URL(keys[i].url).pathname;
      if (KEEP_PATTERN.test(path)) continue;
      await cache.delete(keys[i]);
      excess--;
    }
  } catch (e) { /* 정리 실패는 무해 */ }
}

async function matchFallback(cache, req, url, isDoc) {
  if (isDoc) {
    var hit = await cache.match(docKey(url));
    if (hit) return hit;
    try {
      var shell = new URL('./', self.registration.scope).href; /* r77.7 */
      hit = await cache.match(new Request(shell));
      if (hit) return hit;
    } catch (e) { /* ignore */ }
    return undefined;
  }
  var exact = await cache.match(assetKey(url));
  if (exact) return exact;
  return await cache.match(new Request(url.origin + url.pathname));
}

async function networkFirst(req, url, isDoc) {
  var cache = await caches.open(CACHE);
  var fetchP = fetch(req);
  try {
    /* r77.7: 네트워크가 NET_TIMEOUT_MS 넘게 매달리면 캐시 폴백과 경쟁시킨다. */
    var res = await Promise.race([
      fetchP,
      new Promise(function (_, reject) { setTimeout(function () { reject(new Error('NET_TIMEOUT')); }, NET_TIMEOUT_MS); })
    ]);
    /* r77.7: 307 리다이렉트를 따라 받은 redirected 응답은 문서 캐시에 넣지 않는다(오프라인 새로고침 ERR_FAILED 방지). */
    if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
      try {
        var key = isDoc ? docKey(url) : assetKey(url);
        await cache.put(key, res.clone());
        await trimCache(cache);
      } catch (e) { /* 저장 실패해도 응답은 그대로 전달 */ }
    }
    return res;
  } catch (err) {
    if (err && err.message === 'NET_TIMEOUT') {
      /* 늦게라도 네트워크가 오면 캐시를 갱신해 둔다(응답은 캐시/네트워크 중 먼저 온 쪽). */
      fetchP.then(function (late) {
        if (late && late.status === 200 && late.type === 'basic' && !late.redirected) {
          var k2 = isDoc ? docKey(url) : assetKey(url);
          return cache.put(k2, late.clone());
        }
      }).catch(function () {});
    }
    var hit = await matchFallback(cache, req, url, isDoc);
    if (hit) return hit;
    if (err && err.message === 'NET_TIMEOUT') { try { return await fetchP; } catch (e2) {} }
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', function (event) {
  var req = event.request;

  /* 1) GET 이외는 가로채지 않는다 (POST 등 = 항상 네트워크 패스스루, 절대 캐시 X) */
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* 2) http(s) 가 아니거나 교차 출처(Supabase · Turnstile · 외부 이미지/음원 등)면 패스스루 */
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.origin !== self.location.origin) return;

  /* 3) 방어적 차단 목록(API/인증 경로·호스트) + Range(부분 요청) 패스스루 */
  if (isNeverCache(url)) return;
  if (req.headers.has('range')) return;

  /* 4) HTML 문서(내비게이션 · index.html · admin.html)는 network-first + 오프라인 폴백 */
  if (isHtmlRequest(req, url)) {
    event.respondWith(networkFirst(req, url, true));
    return;
  }

  /* 5) 같은 출처 정적 자산도 network-first (최신 배포 우선, 오프라인만 캐시 폴백) */
  event.respondWith(networkFirst(req, url, false));
});
