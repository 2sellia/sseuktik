/* r77.8 (2027-01-02) — 동양풍 수묵·자개 18종 (캐릭터 6 · 테두리 6 · 도장 6) 전부 MYTHIC · 700코인 런타임 병합 로더
 *   · 원본 에셋: /workspace/sseuk-oriental-18/manifest.json (100% 신규 생성 — 제3자 캐릭터·로고·문자 0건)
 *   · app.css / shop-data.js / art-data.js 무수정. index.html 의 global-items-apply.js 다음 줄(메인 인라인 <script> 앞)에
 *       <script src="oriental-items-apply.js"></script>
 *   · catalog id = manifest id(or_av_* / or_fr_* / or_st_*) · shop_prices item_id = avatars:|frames:|stamps: + id · 700코인.
 *   · 선반 3개(캐릭터·테두리·도장): name "동양풍 수묵·자개 · MYTHIC" · key "oriental" · tier "mythic" · band "myth" (각 신화 구역 마지막에 splice).
 *   · 도장 6종은 MYTH_STAMP_IDS 배열에 push → 기존 신화 도장 FX(st-wrap-myth · rp-myth-stamp · rp-mfx 버스트)를 그대로 상속.
 *   · 1:1 GPU FX(oriental-items.css)용 레이어: 캐릭터(아바타)·테두리에만 DOM 레이어(.ori-fx)를 부착하고,
 *     화면 밖(IntersectionObserver ±120px) 요소는 data-or-fx-off="1" 로 즉시 일시정지(paused).
 *     도장 FX 는 CSS(st-wrap-myth[data-mst="or_st_*"] · #rpSealFx[data-mst] · .rp-mfx[data-mst])만으로 동작한다.
 *   · 생성기: /workspace/sseuk-oriental-18-prep/apply_oriental18.py (manifest.json → 이 파일·CSS·SQL 검증)
 */
(function () {
  "use strict";
  var A = window.SSEUK_ART_DATA, S = window.SSEUK_SHOP_DATA;
  if (!A || !S) { try { console.warn("[oriental-apply] SSEUK_ART_DATA / SSEUK_SHOP_DATA 가 없습니다. art-data.js · shop-data.js 다음에 넣어 주세요."); } catch (e) {} return; }
  if (!A.AV_IMG || !A.SHOP_SHELF_DEFS || !A.SHOP_NEW || !S.SHOP_SKINS || !S.SHOP_AVATARS || !S.SHOP_FRAMES || !S.SHOP_STAMPS) { try { console.warn("[oriental-apply] 슥틱 데이터 구조가 예상과 달라 중단했습니다."); } catch (e) {} return; }
  if (S.SHOP_AVATARS.some(function (x) { return x && x.id === "or_av_baekho"; })) return; // 이미 적용됨

  /* ── 캐릭터 6종 (MYTHIC · 700코인) ── */
  var AVATARS = [
    { id: "or_av_baekho", name: "수묵 백호", price: 700 },
    { id: "or_av_cheongryong", name: "먹빛 청룡", price: 700 },
    { id: "or_av_haetae", name: "금박 구름 해태", price: 700 },
    { id: "or_av_baekhak", name: "달빛 백학", price: 700 },
    { id: "or_av_hongyeou", name: "홍화 붉은 여우", price: 700 },
    { id: "or_av_oktokki", name: "청자 옥토끼", price: 700 }
  ];
  var AV_IMG = {
    or_av_baekho: { accent: "232,238,247", file: "or_av_baekho.webp" },
    or_av_cheongryong: { accent: "86,152,255", file: "or_av_cheongryong.webp" },
    or_av_haetae: { accent: "242,197,107", file: "or_av_haetae.webp" },
    or_av_baekhak: { accent: "223,233,255", file: "or_av_baekhak.webp" },
    or_av_hongyeou: { accent: "255,111,125", file: "or_av_hongyeou.webp" },
    or_av_oktokki: { accent: "134,224,196", file: "or_av_oktokki.webp" }
  };

  /* ── 테두리 6종 (MYTHIC · 700코인) — rimg = manifest 값 그대로 (0.5/r_in*0.965) ── */
  var FRAMES = [
    { id: "or_fr_najeon", name: "나전 자개 흑칠 테두리", price: 700, cls: "frame-or_fr_najeon", img: true, rimg: 1.732 },
    { id: "or_fr_dancheong", name: "금박 단청 구름 테두리", price: 700, cls: "frame-or_fr_dancheong", img: true, rimg: 1.943 },
    { id: "or_fr_maehwa", name: "백자 먹빛 매화 테두리", price: 700, cls: "frame-or_fr_maehwa", img: true, rimg: 1.923 },
    { id: "or_fr_dragon", name: "먹물 금룡 승천 테두리", price: 700, cls: "frame-or_fr_dragon", img: true, rimg: 2.031 },
    { id: "or_fr_chilbo", name: "붉은 칠보 연꽃 테두리", price: 700, cls: "frame-or_fr_chilbo", img: true, rimg: 1.943 },
    { id: "or_fr_bamboo", name: "달빛 대나무 테두리", price: 700, cls: "frame-or_fr_bamboo", img: true, rimg: 1.843 }
  ];

  /* ── 도장 6종 (MYTHIC · 700코인) — cx·cy·r·wf = manifest 값 그대로 (1024 아트 좌표 · or_st_oksa cy=614 필수) ── */
  var STAMPS = [
    { id: "or_st_oksa", name: "황금 용두 옥새", price: 700, lbl: "MYTHIC", img: true, cx: 504.0, cy: 614.0, r: 171.1, wf: 0.8, accent: "240,200,105" },
    { id: "or_st_jusa", name: "주사 붉은 전통 낙관", price: 700, lbl: "MYTHIC", img: true, cx: 512.0, cy: 512.0, r: 228.2, wf: 0.8, accent: "224,82,74" },
    { id: "or_st_brush", name: "먹빛 수묵 붓원(엔소)", price: 700, lbl: "MYTHIC", img: true, cx: 513.2, cy: 521.6, r: 246.6, wf: 0.8, accent: "185,196,212" },
    { id: "or_st_najeon_flower", name: "자개 모란 꽃도장", price: 700, lbl: "MYTHIC", img: true, cx: 512.0, cy: 512.0, r: 210.3, wf: 0.8, accent: "230,208,247" },
    { id: "or_st_baekho_seal", name: "백호 금박 인장", price: 700, lbl: "MYTHIC", img: true, cx: 502.0, cy: 516.0, r: 232.8, wf: 0.8, accent: "239,199,107" },
    { id: "or_st_celadon", name: "비취 청자 연잎 도장", price: 700, lbl: "MYTHIC", img: true, cx: 492.0, cy: 504.0, r: 162.5, wf: 0.8, accent: "127,214,185" }
  ];

  /* ── 선반 3개 — name "동양풍 수묵·자개 · MYTHIC" · key "oriental" · tier "mythic" · band "myth" ── */
  var SHELVES = {
    chars: { key: "oriental", name: "동양풍 수묵·자개 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["or_av_baekho", "or_av_cheongryong", "or_av_haetae", "or_av_baekhak", "or_av_hongyeou", "or_av_oktokki"] },
    frames: { key: "oriental", name: "동양풍 수묵·자개 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["or_fr_najeon", "or_fr_dancheong", "or_fr_maehwa", "or_fr_dragon", "or_fr_chilbo", "or_fr_bamboo"] },
    stamps: { key: "oriental", name: "동양풍 수묵·자개 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["or_st_oksa", "or_st_jusa", "or_st_brush", "or_st_najeon_flower", "or_st_baekho_seal", "or_st_celadon"] }
  };

  // 1) 캐릭터: AV_IMG 객체 + SHOP_AVATARS 배열
  Object.keys(AV_IMG).forEach(function (id) { A.AV_IMG[id] = AV_IMG[id]; });
  AVATARS.forEach(function (a) { S.SHOP_AVATARS.push(a); });
  // 2) 테두리·도장
  FRAMES.forEach(function (x) { S.SHOP_FRAMES.push(x); });
  STAMPS.forEach(function (x) { S.SHOP_STAMPS.push(x); });
  // 3) 도장 6종을 신화 도장 목록에 추가 — 배열 자체는 동결이 아니라 push 가능(랩퍼만 freeze).
  //    → stampWrapHTML 이 st-wrap-myth(.st-fx) 로 감싸고, 결과 팝업은 rp-myth-stamp + rp-mfx 버스트를 켠다.
  if (Array.isArray(A.MYTH_STAMP_IDS)) STAMPS.forEach(function (x) { if (A.MYTH_STAMP_IDS.indexOf(x.id) < 0) A.MYTH_STAMP_IDS.push(x.id); });
  // 4) 선반: 각 카테고리의 마지막 신화(mythic) 선반 바로 뒤에 splice (기존 key 와 겹치면 건너뜀)
  ["chars", "frames", "stamps"].forEach(function (cat) {
    var arr = A.SHOP_SHELF_DEFS[cat];
    if (!Array.isArray(arr) || !SHELVES[cat]) return;
    if (arr.some(function (x) { return x && x.key === "oriental"; })) return;
    var at = 0;
    for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].tier === "mythic") at = i + 1; }
    arr.splice(at, 0, SHELVES[cat]);
  });
  // 5) NEW 배지
  if (Array.isArray(A.SHOP_NEW.avatars)) A.SHOP_NEW.avatars = A.SHOP_NEW.avatars.concat(AVATARS.map(function (x) { return x.id; }));
  if (Array.isArray(A.SHOP_NEW.frames)) A.SHOP_NEW.frames = A.SHOP_NEW.frames.concat(FRAMES.map(function (x) { return x.id; }));
  if (Array.isArray(A.SHOP_NEW.stamps)) A.SHOP_NEW.stamps = A.SHOP_NEW.stamps.concat(STAMPS.map(function (x) { return x.id; }));

  /* ───────────────────────────────────────────────────────────────────────────
   * 1:1 GPU FX 레이어 부착기 (캐릭터 · 테두리) + 화면 밖 자동 일시정지
   *   · 캐릭터(.avatar.av-or_av_*) → <span class="ori-fx ori-av-fx"> (오라 링·스위프·금박/달빛/비취 모트)
   *   · 테두리(.avatar.frame-or_fr_*) → <span class="ori-fx ori-fr-fx"> (림 글로우·코닉 광택·링 글린트)
   *   · 도장(.st-wrap-myth[data-mst^="or_st_"]) 은 CSS 만으로 FX(st-fx ::before/::after) → 관찰만 등록(정지 가드).
   *   · 폴링/타이머 루프 0 · MutationObserver 1개(추가 노드·class/data-mst 변경만) · IntersectionObserver 1개(±120px).
   *   · 실패해도 앱 무영향(모든 DOM 작업 try/catch).
   * ─────────────────────────────────────────────────────────────────────────── */
  (function () {
    if (typeof document === "undefined" || typeof window.MutationObserver !== "function") return;
    var AV_RE = /(?:^|\s)av-or_av_(baekho|cheongryong|haetae|baekhak|hongyeou|oktokki)(?=\s|$)/;
    var FR_RE = /(?:^|\s)frame-or_fr_(najeon|dancheong|maehwa|dragon|chilbo|bamboo)(?=\s|$)/;
    var ST_SEL = '.st-wrap-myth[data-mst^="or_st_"]';
    var FX_RE = /(?:^|\s)ori-fx(?:\s|$)/;
    var AV_HTML = '<i class="ori-av-aura"></i><i class="ori-av-sweep"><b></b></i><i class="ori-av-mote m1"></i><i class="ori-av-mote m2"></i><i class="ori-av-mote m3"></i><i class="ori-av-mote m4"></i>';
    var FR_HTML = '<i class="ori-fr-rim"></i><i class="ori-fr-conic"></i><i class="ori-fr-glint"></i>';
    var io = null, seen = typeof WeakSet === "function" ? new WeakSet() : null;

    try {
      if (typeof window.IntersectionObserver === "function") {
        io = new IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) {
            try { if (ents[i].isIntersecting) ents[i].target.removeAttribute("data-or-fx-off"); else ents[i].target.setAttribute("data-or-fx-off", "1"); } catch (_) {}
          }
        }, { root: null, rootMargin: "120px 0px 120px 0px", threshold: 0.01 });
      }
    } catch (e) { io = null; }

    function watch(el) {
      if (!io) return;
      if (seen) { if (seen.has(el)) return; seen.add(el); }
      else { if (el.getAttribute("data-or-fx-w") === "1") return; el.setAttribute("data-or-fx-w", "1"); }
      el.setAttribute("data-or-fx-off", "1");
      try { io.observe(el); } catch (_) {}
    }
    function hasFx(el) {
      for (var i = 0; i < el.children.length; i++) { var c = el.children[i]; if (typeof c.className === "string" && FX_RE.test(c.className)) return true; }
      return false;
    }
    function clearFx(el) {
      for (var i = el.children.length - 1; i >= 0; i--) { var c = el.children[i]; if (typeof c.className === "string" && FX_RE.test(c.className)) el.removeChild(c); }
    }
    function make(cls, html) { var e = document.createElement("span"); e.className = cls; e.setAttribute("aria-hidden", "true"); e.innerHTML = html; return e; }
    function decorateAvatar(el) {
      try {
        var cn = typeof el.className === "string" ? el.className : "";
        var am = AV_RE.exec(cn), fm = FR_RE.exec(cn);
        var sig = (am ? am[1] : "") + "|" + (fm ? fm[1] : "");
        if (el.getAttribute("data-ori-sig") === sig && (sig === "|" ? !hasFx(el) : hasFx(el))) return;
        clearFx(el);
        if (am) { el.setAttribute("data-ori-av", am[1]); el.appendChild(make("ori-fx ori-av-fx", AV_HTML)); }
        else el.removeAttribute("data-ori-av");
        if (fm) { el.setAttribute("data-ori-fr", fm[1]); el.appendChild(make("ori-fx ori-fr-fx", FR_HTML)); }
        else el.removeAttribute("data-ori-fr");
        el.setAttribute("data-ori-sig", sig);
        if (am || fm) watch(el);
      } catch (_) {}
    }
    function decorateStamp(el) { try { watch(el); } catch (_) {} }
    function scan(root) {
      if (!root || root.nodeType !== 1) return;
      try {
        if (root.classList && root.classList.contains("avatar")) decorateAvatar(root);
        if (root.matches && root.matches(ST_SEL)) decorateStamp(root);
        if (root.querySelectorAll) {
          var avs = root.querySelectorAll(".avatar");
          for (var i = 0; i < avs.length; i++) decorateAvatar(avs[i]);
          var sts = root.querySelectorAll(ST_SEL);
          for (var j = 0; j < sts.length; j++) decorateStamp(sts[j]);
        }
      } catch (_) {}
    }
    function boot() {
      scan(document.body || document.documentElement);
      try {
        new MutationObserver(function (recs) {
          for (var i = 0; i < recs.length; i++) {
            var r = recs[i];
            if (r.type === "attributes") {
              var t = r.target;
              if (t && t.nodeType === 1) {
                if (t.classList && t.classList.contains("avatar")) decorateAvatar(t);
                else if (t.matches && t.matches(ST_SEL)) decorateStamp(t);
              }
              continue;
            }
            var ns = r.addedNodes || [];
            for (var j = 0; j < ns.length; j++) if (ns[j].nodeType === 1) scan(ns[j]);
          }
        }).observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-mst"] });
      } catch (_) {}
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
    try { window.SSEUK_ORIENTAL_FX = { decorateAll: function () { scan(document.body || document.documentElement); }, offAttr: "data-or-fx-off", rootMargin: 120 }; } catch (_) {}
  })();

  try {
    window.SSEUK_ORIENTAL_APPLIED = true;
    window.SSEUK_ORIENTAL18 = {
      version: "r77.8", tier: "mythic", price: 700, shelf: "동양풍 수묵·자개 · MYTHIC",
      avatars: AVATARS.map(function (x) { return x.id; }),
      frames: FRAMES.map(function (x) { return x.id; }),
      stamps: STAMPS.map(function (x) { return x.id; })
    };
  } catch (e) {}
})();
