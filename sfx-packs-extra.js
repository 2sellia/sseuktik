/* 슥틱(SSEUKTIK) r76.14 — 🔊 자체 합성 타격음 팩 15종 웹 매니페스트 + 재생 헬퍼
 * ────────────────────────────────────────────────────────────────────────────────
 * · 팩   : 클래식 4(typewriter·droplet·katana·arcade) + 모던 6(mech·wood·crystal·laser·jazz·bubble) + 동양풍 5(gayageum·chime·moktak·gong·daegeum)
 *          — 각 yes / no / stamp 3종 = MP3 45개 (기존 12 + r76.14 신규 33)
 * · 출처 : 100% 자체 절차 합성(sseuk-sfx-packs/_gen · sseuk-sfx-new11/_gen · numpy + ffmpeg) — 외부 샘플·저작물 0 · 무제한 상업 사용 가능
 * · 포맷 : MP3 CBR 96 kbps · 44.1 kHz · mono · ID3 없음 / 45개 합 377,397 B (368.55 KiB)
 * · 위치 : sseuk-app/sfx-extra/{pack}_{kind}.mp3  →  배포 gh-pages `sseuk/sfx-extra/` (index.html 기준 상대경로 `sfx-extra/`)
 * · 로드 : index.html 의 <script src="sfx-pack.js"></script> 다음 줄에 <script src="sfx-packs-extra.js"></script>
 *          (클래식 스크립트 · 외부 의존성 0 · 실패해도 아래 `window.SSEUK_SFX_PACKS` 가 없으면 앱은 기존 기본 차임으로 그대로 동작)
 * · 전역 : window.SSEUK_SFX_PACKS (Object.freeze) — 기존 window.SSEUK_SFX_PACK(기본 Mixkit 차임)과 별개 · 새 localStorage 키 0
 * · 정가 : 15팩 전부 100코인 통일(r76.1 정책) · 번들 구성·가격은 shop-data.js SHOP_SFX
 * · 선반 : category = "classic"(기존 4) | "modern"(신규 6) | "oriental"(신규 5) — index.html 타격음 선반 3종 + 번들 선반
 * · 연동 : sseuk-app/R78_ASSETS_SPEC.md 참고. 이 파일은 index.html · app.css · 서버를 건드리지 않는다.
 *
 * 쓰는 법 (3줄 요약)
 *   SSEUK_SFX_PACKS.preload(ctx, "katana");                          // 첫 사용자 제스처 뒤 3종 지연 디코딩(1회)
 *   var ok = SSEUK_SFX_PACKS.play("katana", "yes", { ctx: ctx, dest: getMaster(ctx).gain || ctx.destination });
 *   if (!ok) → 아직 디코딩 전이라는 뜻이니 호출부가 기존 기본 차임을 대신 재생
 */
(function (root) {
  "use strict";

  var VERSION = "r76.14";
  var BASE = "sfx-extra/";          // index.html 기준 상대 경로 (gh-pages `sseuk/sfx-extra/`)
  var KINDS = ["yes", "no", "stamp"];
  var DEFAULT_VOLUME = 0.8;         // 기존 4팩 RMS −19.4~−20.5 dBFS · 신규 11종 −10.6~−22.8 dBFS(팩별 편차 — 원본 그대로 0.8 유지)
  var FADE_MS = 40;                 // 연타 시 이전 보이스 페이드아웃(ms)

  // ── 팩 정의 ──────────────────────────────────────────────────────────────────
  //    파일 실측: bytes · ms(길이 ms) · hz(스펙트럼 음색 중심) · desc(효과 설명)
  //    category: classic(기존 4) · modern(모던 6) · oriental(동양풍 5) — 상점 선반 구분
  //    coins · lbl 은 r76.1 확정 정가(15팩 전부 100코인 통일 · 번들 가격은 shop-data.js SHOP_SFX)
  var DEFS = [
    { id: "typewriter", label: "타자기 타격음", short: "타자기", coins: 100, lbl: "SFX", category: "classic",
      blurb: "경쾌한 타건과 벨로 “쓱”의 손맛을 살리는 클래식 팩",
      sounds: {
        yes:   [6896, 520, 3807, "경쾌한 두 번 타건 + 타자기 벨 톤"],
        no:    [5329, 380, 1516, "묵직한 단타 + 둔탁한 플래튼 쿵"],
        stamp: [9717, 740, 3919, "캐리지 리턴 래칫 7틱 + 확정 벨"]
      } },
    { id: "droplet", label: "물방울 타격음", short: "물방울", coins: 100, lbl: "SFX", category: "classic",
      blurb: "맑은 물방울 블루프 — 조용하고 감성적인 팩",
      sounds: {
        yes:   [7523, 560, 1543, "상승 블루프 2연타 (520→1180 · 780→1650 Hz)"],
        no:    [5955, 440, 496, "하강 블루프 2연타 + 낮은 플롭"],
        stamp: [10658, 820, 2026, "큰 물방울 + 연쇄 버블 6개 + 잔물결"]
      } },
    { id: "katana", label: "검기 타격음", short: "검기", coins: 100, lbl: "SFX", category: "classic",
      blurb: "칼날이 공기를 가르는 슈윙과 메탈릭 링 — 손맛 최강",
      sounds: {
        yes:   [7523, 560, 4661, "고음 베기 whoosh + 맑은 칼날 링"],
        no:    [6896, 500, 1694, "저음 둔중 베기 + 낮은 울림"],
        stamp: [10344, 800, 4950, "십자 연속 베기(상승→하강) + 이중 칼날 링"]
      } },
    { id: "arcade", label: "오락실 타격음", short: "오락실", coins: 100, lbl: "SFX", category: "classic",
      blurb: "코인 인서트와 파워업 런 — 레트로의 현대식 재해석",
      sounds: {
        yes:   [7523, 560, 4421, "E 메이저 상승 4음 아르페지오 (FM 글라스)"],
        no:    [5955, 440, 314, "하강 피치 벤드 2음 — 둔탁한 “뿌웁”"],
        stamp: [10658, 820, 4937, "코인 인서트 칭 + 상승 5음 파워업 런 + 잔향"]
      } },
    { id: "mech", label: "기계식 청축 키보드", short: "기계식", coins: 100, lbl: "SFX", category: "modern",
      blurb: "경쾌한 청축 더블 클릭과 4연타 롤 — 타건 손맛 그대로",
      sounds: {
        yes:   [6269, 470, 4136, "경쾌한 청축 더블 클릭 — 찰칵!"],
        no:    [5642, 400, 437, "묵직한 단타 — 둔탁한 클랙"],
        stamp: [10031, 780, 3105, "4연타 롤 + 엔터 스페이스 쿵"]
      } },
    { id: "wood", label: "우드 묵직한 도장", short: "우드", coins: 100, lbl: "SFX", category: "modern",
      blurb: "마른 원목 톡톡 · 묵직한 도장 쾅까지 — 손에 잡히는 타격",
      sounds: {
        yes:   [6896, 500, 3203, "마른 원목 '톡톡' 두 번 — 청명한 타격"],
        no:    [5955, 420, 500, "낮고 둔탁한 원목 '툭'"],
        stamp: [10971, 860, 1774, "묵직한 원목 도장 '쾅' + 여운"]
      } },
    { id: "crystal", label: "크리스탈 샴페인", short: "크리스탈", coins: 100, lbl: "SFX", category: "modern",
      blurb: "샴페인 잔이 울리는 맑은 크리스탈 클링크",
      sounds: {
        yes:   [7836, 600, 5040, "샴페인 잔 '팅' 2연 타격 + 기포"],
        no:    [5955, 440, 2026, "낮게 가라앉는 유리 '톤크' 2연"],
        stamp: [11911, 920, 4705, "4음 상승 클링크 화음 + 긴 잔향"]
      } },
    { id: "laser", label: "레이저 SF 펄스", short: "레이저", coins: 100, lbl: "SFX", category: "modern",
      blurb: "상승 사이버 스윕과 레이저 펄스 — SF 감성",
      sounds: {
        yes:   [6896, 520, 4225, "상승 사이버 스윕 + 맑은 핑"],
        no:    [5955, 420, 608, "하강 레이저 펄스 — 낮고 둔하게"],
        stamp: [10971, 860, 2678, "차지업 → 대형 펄스 + 서브 + 핑 에코"]
      } },
    { id: "jazz", label: "재즈 피아노 터치", short: "재즈", coins: 100, lbl: "SFX", category: "modern",
      blurb: "Cmaj7 재즈 화음으로 부드럽게 — 피아노 터치",
      sounds: {
        yes:   [7836, 580, 635, "Cmaj7 부드러운 롤 화음"],
        no:    [6582, 480, 405, "Am7 낮게 가라앉는 단조 화음"],
        stamp: [11911, 920, 1119, "상승 재즈 런 → Cmaj9 확정 화음"]
      } },
    { id: "bubble", label: "버블 팝 쿠션", short: "버블", coins: 100, lbl: "SFX", category: "modern",
      blurb: "탱글한 버블 팝과 통통 튀는 연쇄 버블 — 가벼운 손맛",
      sounds: {
        yes:   [6896, 500, 1806, "탱글 피치업 팝 2연타"],
        no:    [5642, 400, 431, "낮게 꺼지는 팝 + 쿠션"],
        stamp: [10344, 800, 1968, "큰 팝 + 통통 튀는 연쇄 버블"]
      } },
    { id: "gayageum", label: "가야금 탄음", short: "가야금", coins: 100, lbl: "SFX", category: "oriental",
      blurb: "가야금 탄음과 농현 — 애절한 동양의 울림",
      sounds: {
        yes:   [9090, 700, 1154, "가야금 E4 탄음 + 농현 2음"],
        no:    [6896, 520, 1011, "낮은 가야금 A3 — 눌러 내리는 애절한 울림"],
        stamp: [12225, 950, 1158, "5현 훑기 글리산도 + A4 농현 피니시"]
      } },
    { id: "chime", label: "절 풍경 (풍령)", short: "풍경", coins: 100, lbl: "SFX", category: "oriental",
      blurb: "절 풍경의 맑은 여운 — 바람결처럼 잔잔하게",
      sounds: {
        yes:   [10031, 780, 3862, "맑은 풍경 G6 + 잔잔한 여운"],
        no:    [6582, 480, 1823, "낮게 눌린 풍경 C6 — 짧게 멎는 울림"],
        stamp: [12225, 950, 3411, "4음 풍경 카스케이드 + 바람결 잔향"]
      } },
    { id: "moktak", label: "목탁 · 죽비", short: "목탁", coins: 100, lbl: "SFX", category: "oriental",
      blurb: "목탁 딱딱 · 죽비 탁 — 단정하고 깊은 울림",
      sounds: {
        yes:   [6896, 520, 3064, "또렷한 목탁 '딱딱' 2타"],
        no:    [5955, 420, 456, "낮고 먹먹한 목탁 '톡'"],
        stamp: [10971, 860, 1751, "죽비 '탁' → 깊은 목탁 '딱!' + 울림"]
      } },
    { id: "gong", label: "청동 징 / 대북", short: "징·대북", coins: 100, lbl: "SFX", category: "oriental",
      blurb: "청동 징과 대북의 공명 — 신화적 도장",
      sounds: {
        yes:   [9404, 720, 713, "청동 징 타격 + 은은한 배음 블룸"],
        no:    [6896, 500, 265, "손으로 눌러 멎게 한 낮은 징 '웅'"],
        stamp: [12225, 950, 830, "대북 '쿵' + 청동 징 공명 — 신화 도장"]
      } },
    { id: "daegeum", label: "대금 / 옥피리", short: "대금", coins: 100, lbl: "SFX", category: "oriental",
      blurb: "대금과 옥피리의 숨결 — 상승 휘몰이",
      sounds: {
        yes:   [8777, 660, 3153, "대금 E5→A5 상승 두 음 + 숨결"],
        no:    [7523, 550, 1285, "대금 A4→E4 하강 — 낮게 스러지는 숨결"],
        stamp: [12225, 950, 3244, "대금 5음 상승 휘몰이 + 옥피리 청"]
      } }
  ];

  // ── 매니페스트 조립(동결) ─────────────────────────────────────────────────────
  var PACKS = {};
  var PACK_IDS = [];
  var TOTAL_BYTES = 0;
  DEFS.forEach(function (d) {
    var sounds = {};
    var packBytes = 0;
    KINDS.forEach(function (kind) {
      var s = d.sounds[kind];
      var file = d.id + "_" + kind + ".mp3";
      sounds[kind] = Object.freeze({
        pack: d.id, kind: kind, file: file, path: BASE + file,
        bytes: s[0], ms: s[1], hz: s[2], desc: s[3]
      });
      packBytes += s[0];
    });
    TOTAL_BYTES += packBytes;
    PACKS[d.id] = Object.freeze({
      id: d.id, label: d.label, short: d.short, blurb: d.blurb,
      coins: d.coins, lbl: d.lbl, category: d.category, bytes: packBytes, sounds: Object.freeze(sounds)
    });
    PACK_IDS.push(d.id);
  });
  Object.freeze(PACKS);
  Object.freeze(PACK_IDS);

  function packOf(id) {
    return (typeof id === "string" && Object.prototype.hasOwnProperty.call(PACKS, id)) ? PACKS[id] : null;
  }
  function clamp01(v) {
    v = Number(v);
    if (!isFinite(v)) return 0;
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  // ── 조회 헬퍼 ────────────────────────────────────────────────────────────────
  /** has(pack[, kind]) → 팩(또는 그 효과 1종)이 매니페스트에 있는지 */
  function has(pack, kind) {
    var p = packOf(pack);
    if (kind == null) return !!p;
    return !!(p && Object.prototype.hasOwnProperty.call(p.sounds, kind));
  }
  /** meta(pack, kind) → { pack, kind, file, path, bytes, ms, hz, desc } | null */
  function meta(pack, kind) {
    var p = packOf(pack);
    return (p && Object.prototype.hasOwnProperty.call(p.sounds, kind)) ? p.sounds[kind] : null;
  }
  /** path(pack, kind) → "sfx-extra/katana_yes.mp3" | null (index.html 기준 상대 경로) */
  function path(pack, kind) {
    var m = meta(pack, kind);
    return m ? m.path : null;
  }
  /** url(pack, kind) → document.baseURI 기준 절대 URL | null (fetch·<audio> 용) */
  function url(pack, kind) {
    var r = path(pack, kind);
    if (!r) return null;
    try {
      if (typeof document !== "undefined" && document && document.baseURI && typeof URL === "function") {
        return new URL(r, document.baseURI).href;
      }
    } catch (_) { /* 상대 경로 그대로 사용 */ }
    return r;
  }

  // ── 디코딩 캐시(AudioContext 별) ─────────────────────────────────────────────
  //    ctxCache: ctx → { buffers: { pack: { yes, no, stamp } }, pending: { pack: Promise } }
  var ctxCache = (typeof WeakMap === "function") ? new WeakMap() : null;
  var sharedCtx = null;   // opts.ctx 없이 play() 를 부른 경우를 위한 자체 AudioContext(지연 생성)

  function entryOf(ctx) {
    if (!ctxCache) return null;
    var e = ctxCache.get(ctx);
    if (!e) { e = { buffers: {}, pending: {} }; ctxCache.set(ctx, e); }
    return e;
  }
  function canDecode(ctx) {
    return !!(ctx && typeof ctx.decodeAudioData === "function" &&
      typeof root.fetch === "function" && typeof root.Uint8Array === "function");
  }
  function getSharedCtx() {
    if (sharedCtx) return sharedCtx;
    try {
      var Ctx = root.AudioContext || root.webkitAudioContext;
      if (Ctx) sharedCtx = new Ctx();
    } catch (_) { sharedCtx = null; }
    return sharedCtx;
  }
  // decodeAudioData: 최신 Promise 반환형 + 구형 WebKit 콜백형 겸용
  function decodeOne(ctx, u) {
    return root.fetch(u).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    }).then(function (ab) {
      return new Promise(function (res, rej) {
        var done = false;
        var ok = function (b) { if (!done) { done = true; res(b); } };
        var fail = function (e) { if (!done) { done = true; rej(e); } };
        try {
          var p = ctx.decodeAudioData(ab, ok, fail);
          if (p && typeof p.then === "function") p.then(ok, fail);
        } catch (e) { fail(e); }
      });
    });
  }

  /** preload(ctx, pack) → Promise<boolean>
   *  선택한 팩의 yes / no / stamp 3종을 1회만 내려받아 디코딩하고 ctx 캐시에 둔다.
   *  이미 있으면 즉시 true · 네트워크/디코딩 실패 또는 ctx 없음 → false(호출부는 기본 차임 유지). */
  function preload(ctx, pack) {
    var p = packOf(pack);
    if (!ctx) return Promise.resolve(false);
    var e = entryOf(ctx);
    if (!p || !e || !canDecode(ctx)) return Promise.resolve(false);
    if (e.buffers[pack]) return Promise.resolve(true);
    if (!e.pending[pack]) {
      var bufs = {};
      e.pending[pack] = Promise.all(KINDS.map(function (k) {
        return decodeOne(ctx, url(pack, k)).then(function (b) { bufs[k] = b; return true; }, function () { return false; });
      })).then(function (oks) {
        if (oks.every(Boolean)) { e.buffers[pack] = bufs; return true; }
        return false; // 3종 중 하나라도 실패하면 그 팩은 통째로 기본 차임 유지
      }, function () { return false; }).then(function (ok) {
        delete e.pending[pack]; // 실패 시 다음 호출에서 재시도 가능
        return ok;
      });
    }
    return e.pending[pack];
  }

  // ── 재생 ─────────────────────────────────────────────────────────────────────
  var live = [];            // 재생 중 WebAudio 보이스: { ctx, key, src, gain, at }
  var audioTpl = {};        // <audio> 폴백 템플릿(팩별 1개)
  var audioNow = {};        // <audio> 폴백 재생 중: key → HTMLAudioElement

  function fadeStop(voice, now, ms) {
    try {
      var t = Math.max(Number(now) || 0, Number(voice.at) || 0);
      var g = voice.gain && voice.gain.gain;
      if (g && typeof g.setValueAtTime === "function" && typeof g.linearRampToValueAtTime === "function") {
        try { g.cancelScheduledValues(t); } catch (_) {}
        try { g.setValueAtTime(g.value, t); } catch (_) {}
        g.linearRampToValueAtTime(0.0001, t + Math.max(0, ms) / 1000);
      }
      voice.src.stop(t + Math.max(0, ms) / 1000);
    } catch (_) { try { voice.src.stop(); } catch (__) {} }
  }
  function pruneLive() {
    for (var i = live.length - 1; i >= 0; i--) {
      var v = live[i];
      if (v.ended) live.splice(i, 1);
    }
  }
  // AudioContext 미지원 환경: 파일 URL 을 <audio> 로 1회 재생
  function playAudio(m, opts) {
    try {
      if (typeof root.Audio !== "function") return false;
      var vol = clamp01(opts.volume == null ? DEFAULT_VOLUME : opts.volume);
      if (!(vol > 0)) return false;
      var u = url(m.pack, m.kind);
      if (!u) return false;
      var key = m.pack + "|" + m.kind;
      var prev = audioNow[key];
      if (prev) { try { prev.pause(); prev.currentTime = 0; } catch (_) {} }
      var tpl = audioTpl[m.pack] || (audioTpl[m.pack] = new root.Audio());
      var a = (typeof tpl.cloneNode === "function") ? tpl.cloneNode(false) : new root.Audio();
      a.src = u;
      try { a.preload = "auto"; } catch (_) {}
      try { a.volume = vol; a.playbackRate = Number(opts.rate) || 1; } catch (_) {}
      audioNow[key] = a;
      var pr = a.play && a.play();
      if (pr && typeof pr.catch === "function") pr.catch(function () {});
      return true;
    } catch (_) { return false; }
  }

  /** play(pack, kind, opts) → boolean — 실제로 재생을 시작했으면 true
   *  · 버퍼가 이미 디코딩돼 있으면 WebAudio 로 즉시 1회 재생 → true.
   *  · 아직 없으면 preload(ctx, pack) 를 백그라운드로 시작하고 false → 호출부는 기존 기본 차임을 즉시 재생(첫 스와이프 지연 0).
   *  · AudioContext 자체가 없으면 <audio> 폴백 재생 시도.
   *  opts: { ctx?, dest?, volume?=0.8, rate?=1, fadeMs?=40 }
   *    ctx    앱의 AudioContext (index.html ensureAudio() 반환값) — 생략 시 자체 지연 생성
   *    dest   연결 대상 AudioNode (예: getMaster(ctx).gain || ctx.destination) — 생략 시 ctx.destination
   *    volume 0~1 (기본 0.8) — 앱 마스터 게인(0.88 × 효과음 볼륨) 위에 곱해진다
   *    rate   재생 속도(기본 1) — 짧은 타격음은 콤보 피치 변조를 하지 않는다(스펙 §6-4)
   *    fadeMs 연타 시 이전 보이스 페이드아웃(기본 40 ms · 단일 보이스) */
  function play(pack, kind, opts) {
    var m = meta(pack, kind);
    if (!m) return false;
    opts = opts || {};
    var ctx = opts.ctx || getSharedCtx();
    if (ctx) {
      var e = entryOf(ctx);
      var bufs = e && e.buffers[pack];
      var buf = bufs && bufs[kind];
      if (!buf) { preload(ctx, pack); return false; } // 첫 스와이프: 기본 차임으로 즉시 응답
      try {
        var vol = clamp01(opts.volume == null ? DEFAULT_VOLUME : opts.volume);
        if (!(vol > 0)) return false;
        if (ctx.state === "suspended" && typeof ctx.resume === "function") { try { ctx.resume(); } catch (_) {} }
        var dest = opts.dest || ctx.destination;
        var now = Number(ctx.currentTime) || 0;
        var key = pack + "|" + kind;
        var fadeMs = opts.fadeMs == null ? FADE_MS : Math.max(0, Number(opts.fadeMs) || 0);
        pruneLive();
        for (var i = 0; i < live.length; i++) { // 같은 팩·같은 효과의 이전 보이스는 40ms 페이드로 정리
          var v = live[i];
          if (v.ctx === ctx && v.key === key) { fadeStop(v, now, fadeMs); v.ended = true; }
        }
        var src = ctx.createBufferSource();
        src.buffer = buf;
        try { src.playbackRate.value = Number(opts.rate) || 1; } catch (_) {}
        var g = ctx.createGain();
        try { g.gain.value = vol; } catch (_) { try { g.gain = vol; } catch (__) {} }
        src.connect(g); g.connect(dest);
        var voice = { ctx: ctx, key: key, src: src, gain: g, at: now, ended: false };
        try {
          src.onended = function () { voice.ended = true; };
        } catch (_) {}
        src.start(now);
        live.push(voice);
        return true;
      } catch (_) { return false; }
    }
    return playAudio(m, opts); // WebAudio 미지원 환경
  }

  /** stop() — 재생 중인 모든 타격음(WebAudio · <audio> 폴백)을 즉시 정지(효과음 음소거 토글 연동용) */
  function stop() {
    var now = 0;
    pruneLive();
    for (var i = 0; i < live.length; i++) {
      var v = live[i];
      try { now = Number(v.ctx && v.ctx.currentTime) || 0; } catch (_) {}
      fadeStop(v, now, 0);
      v.ended = true;
    }
    live.length = 0;
    Object.keys(audioNow).forEach(function (k) {
      var a = audioNow[k];
      try { a.pause(); a.currentTime = 0; } catch (_) {}
    });
    audioNow = {};
  }

  // ── 전역 노출(동결) ──────────────────────────────────────────────────────────
  root.SSEUK_SFX_PACKS = Object.freeze({
    VERSION: VERSION,
    BASE: BASE,
    KINDS: Object.freeze(KINDS.slice()),
    PACK_IDS: PACK_IDS,
    PACKS: PACKS,
    TOTAL_BYTES: TOTAL_BYTES,
    DEFAULT_VOLUME: DEFAULT_VOLUME,
    FADE_MS: FADE_MS,
    has: has,
    meta: meta,
    path: path,
    url: url,
    preload: preload,
    play: play,
    stop: stop
  });
})(typeof window !== "undefined" ? window : this);
