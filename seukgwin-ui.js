/*! 슥틱(SSEUKTIK) r77.1 — 공식 마스코트 슥귄 UI 마운트 (seukgwin-ui.js)
 *  드롭인 · 외부 의존 0 · DOM 감시자 0 · 기존 앱 JS/DOM 덮어쓰기 0 · 실패 시 조용히 폴백
 *  부착 지점:
 *   1) 로딩 스플래시 #sgLoading (DOM 준비 직후 주입 → 준비 완료/최대 대기 후 opacity 페이드 후 제거)
 *   2) 오류 #bootError .be-card 첫 자식 .sg-be-hero (슥귄 128/256 WebP + PNG 폴백)
 *   3) 소개/정보 #policyModal .sheet 상단 .sg-info (약관·정책 모달 히어로)
 *   (빈 화면 .hot-empty/.shop-empty/.noti-empty/.manage-empty 는 seukgwin-ui.css ::before 로 처리)
 *  에셋 경로: 이 스크립트와 같은 위치의 seukgwin/seukgwin-{512,256,128}.{webp,png}
 */
(function () {
  "use strict";

  if (window.__SSEUKGWIN_UI_MOUNTED__) return;
  window.__SSEUKGWIN_UI_MOUNTED__ = true;

  var VERSION = "r77.1";
  var ALT = "슥틱 공식 마스코트 슥귄";
  var MIN_SHOW_MS = 360;
  var MAX_SHOW_MS = 1400;
  var FADE_MS = 220;
  var MIN_SHOW_REDUCED_MS = 90;

  var loadingEl = null;
  var loadingDone = true;
  var loadingTimer = null;
  var loadingHideTimer = null;
  var loadingShownAt = 0;

  function reducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function now() {
    return Date.now ? Date.now() : new Date().getTime();
  }

  /* 이 스크립트가 놓인 폴더 기준으로 seukgwin/ 에셋 경로를 계산한다. */
  function resolveBase() {
    var src = "";
    try {
      if (document.currentScript && document.currentScript.src) src = document.currentScript.src;
    } catch (e) {}
    if (!src) {
      try {
        var list = document.querySelectorAll('script[src*="seukgwin-ui"]');
        if (list.length) src = list[list.length - 1].src || "";
      } catch (e) {}
    }
    if (src) {
      try {
        return new URL("seukgwin/", src).href;
      } catch (e) {}
      var cut = src.lastIndexOf("/");
      if (cut >= 0) return src.slice(0, cut + 1) + "seukgwin/";
    }
    return "seukgwin/";
  }

  var BASE = resolveBase();

  /* <picture>: 모던 브라우저는 WebP srcset, 미지원 환경은 PNG 폴백. */
  function makePicture(picClass, imgClass, sizes, widths, dim) {
    var pic = document.createElement("picture");
    pic.className = picClass;

    var source = document.createElement("source");
    source.type = "image/webp";
    var webpSet = [];
    var pngSet = [];
    for (var i = 0; i < widths.length; i++) {
      webpSet.push(BASE + "seukgwin-" + widths[i] + ".webp " + widths[i] + "w");
      pngSet.push(BASE + "seukgwin-" + widths[i] + ".png " + widths[i] + "w");
    }
    source.srcset = webpSet.join(", ");
    source.sizes = sizes;

    var img = document.createElement("img");
    img.className = imgClass;
    img.alt = ALT;
    img.decoding = "async";
    img.draggable = false;
    img.width = dim;
    img.height = dim;
    img.setAttribute("srcset", pngSet.join(", "));
    img.setAttribute("sizes", sizes);
    img.src = BASE + "seukgwin-" + widths[widths.length - 1] + ".png";

    pic.appendChild(source);
    pic.appendChild(img);
    return pic;
  }

  /* ── 1) 로딩 스플래시 ───────────────────────────────────────────── */
  function buildLoading() {
    var box = document.createElement("div");
    box.id = "sgLoading";
    box.className = "sg-loading";
    box.setAttribute("role", "status");
    box.setAttribute("aria-label", "SSEUKTIK");

    var stage = document.createElement("div");
    stage.className = "sg-loading-stage";

    var glow = document.createElement("span");
    glow.className = "sg-loading-glow";
    glow.setAttribute("aria-hidden", "true");

    var shadow = document.createElement("span");
    shadow.className = "sg-loading-shadow";
    shadow.setAttribute("aria-hidden", "true");

    var pic = makePicture("sg-loading-pic", "sg-loading-mascot", "(max-width: 420px) 66vw, 284px", [128, 256, 512], 240);

    stage.appendChild(glow);
    stage.appendChild(shadow);
    stage.appendChild(pic);
    box.appendChild(stage);

    var brand = document.createElement("div");
    brand.className = "sg-loading-brand";
    brand.setAttribute("aria-hidden", "true");
    var b = document.createElement("b");
    b.textContent = "슥틱";
    var en = document.createElement("span");
    en.textContent = "SSEUKTIK";
    brand.appendChild(b);
    brand.appendChild(en);
    box.appendChild(brand);

    var dots = document.createElement("div");
    dots.className = "sg-loading-dots";
    dots.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 3; i++) dots.appendChild(document.createElement("i"));
    box.appendChild(dots);

    return box;
  }

  function removeLoading() {
    if (loadingEl && loadingEl.parentNode) loadingEl.parentNode.removeChild(loadingEl);
    loadingEl = null;
  }

  function hideLoading(immediate) {
    if (!loadingEl || loadingDone) return;
    loadingDone = true;
    if (loadingTimer) { clearTimeout(loadingTimer); loadingTimer = null; }
    if (loadingHideTimer) { clearTimeout(loadingHideTimer); loadingHideTimer = null; }
    if (immediate || reducedMotion()) {
      removeLoading();
      return;
    }
    loadingEl.classList.add("sg-out");
    loadingEl.setAttribute("aria-hidden", "true");
    loadingHideTimer = setTimeout(function () {
      loadingHideTimer = null;
      removeLoading();
    }, FADE_MS + 30);
  }

  function mountLoading() {
    if (!document.body) return;
    if (document.getElementById("sgLoading")) return;
    /* 백그라운드 탭·미리보기 렌더가 아닌 실제 화면에서만 표시 */
    if (document.hidden) return;

    loadingEl = buildLoading();
    loadingDone = false;
    loadingShownAt = now();
    document.body.appendChild(loadingEl);

    /* 검증 스크립트가 로딩 화면을 잡을 때만 쓰는 홀드 플래그 */
    if (window.__SG_HOLD_LOADING__) return;

    var started = loadingShownAt;
    var minMs = reducedMotion() ? MIN_SHOW_REDUCED_MS : MIN_SHOW_MS;

    function scheduleHide() {
      if (loadingDone) return;
      var elapsed = now() - started;
      var wait = minMs - elapsed;
      if (wait < 0) wait = 0;
      if (loadingTimer) clearTimeout(loadingTimer);
      loadingTimer = setTimeout(function () {
        loadingTimer = null;
        hideLoading(false);
      }, wait);
    }

    if (document.readyState === "complete") scheduleHide();
    else window.addEventListener("load", scheduleHide, { once: true });

    /* load 이벤트가 늦거나 오지 않아도 최대 대기 후 닫는다 */
    setTimeout(scheduleHide, MAX_SHOW_MS);
    /* 어떤 이유로든 남지 않도록 절대 안전장치 */
    setTimeout(function () { hideLoading(true); }, MAX_SHOW_MS + 900);
  }

  /* ── 2) 오류(#bootError) ────────────────────────────────────────── */
  function mountError() {
    var card = document.querySelector("#bootError .be-card");
    if (!card || card.querySelector(".sg-be-hero")) return;
    var hero = document.createElement("div");
    hero.className = "sg-be-hero";
    var pic = makePicture("sg-be-pic", "sg-be-mascot", "112px", [128, 256], 108);
    hero.appendChild(pic);
    card.insertBefore(hero, card.firstChild);
  }

  /* ── 3) 소개/정보(#policyModal) ─────────────────────────────────── */
  function mountInfo() {
    var sheet = document.querySelector("#policyModal .sheet");
    if (!sheet || sheet.querySelector(".sg-info")) return;
    var head = sheet.querySelector(".sh-head");

    var info = document.createElement("div");
    info.className = "sg-info";
    info.id = "sgInfo";
    info.setAttribute("role", "note");

    var badge = document.createElement("span");
    badge.className = "sg-info-badge";
    var pic = makePicture("sg-info-pic", "sg-info-mascot", "40px", [128, 256], 40);
    badge.appendChild(pic);

    var tx = document.createElement("span");
    tx.className = "sg-info-tx";
    var name = document.createElement("b");
    name.className = "sg-info-name";
    name.textContent = "슥귄";
    var sub = document.createElement("span");
    sub.className = "sg-info-sub";
    sub.textContent = "SEUKGWIN";
    tx.appendChild(name);
    tx.appendChild(sub);

    var dot = document.createElement("span");
    dot.className = "sg-info-dot";
    dot.setAttribute("aria-hidden", "true");

    info.appendChild(badge);
    info.appendChild(tx);
    info.appendChild(dot);

    if (head && head.parentNode === sheet) sheet.insertBefore(info, head.nextSibling);
    else sheet.insertBefore(info, sheet.firstChild);
  }

  function init() {
    try { mountLoading(); } catch (e) {}
    try { mountError(); } catch (e) {}
    try { mountInfo(); } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.SSSeukgwinUi = {
    version: VERSION,
    alt: ALT,
    base: BASE,
    hideLoading: hideLoading,
    refresh: function () {
      try { mountError(); } catch (e) {}
      try { mountInfo(); } catch (e) {}
    },
    reducedMotion: reducedMotion
  };
})();
