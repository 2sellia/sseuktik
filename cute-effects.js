/*!
 * cute-effects.js — (선택) 슥틱 큐트 스킨 11종 캐릭터 이펙트 + 투표 충격파/버스트 + ON/OFF 스위치
 *
 *   index.html </body> 앞에 추가하세요 (cute-effects.css 와 함께):
 *     <link rel="stylesheet" href="cute-effects.css" />
 *     ...
 *     <script src="cute-effects.js"></script>
 *   · 기존 index.html / app.css / art-data.js / shop-data.js 를 한 줄도 고치지 않고,
 *     DOM 관찰(MutationObserver)만으로 사이트 카드(.card, #shopPvCard, #resultPop, .post-me) 위에
 *     프리뷰 미니앱에서 확정한 캐릭터 이펙트를 얹습니다.
 *   · 투표 결과 팝업(#resultPop)이 열릴 때 장착 도장(#rpSeal) 자리에서 충격파 + 버스트가 터집니다.
 *   · ON/OFF: 앱의 BGM 시트(설정) 안 "효과음" 스위치 밑에 "큐트 스킨 이펙트" 스위치를 자동으로 넣어 줍니다.
 *     (저장: localStorage["sseuk_cute_fx"] = "on" | "off", <html data-cute-fx="…">)
 *   · 기존 슥틱 내부는 IIFE(클로저)라 밖에서 함수를 덮어쓸 수 없어서, 내부 상태를 건드리지 않고 DOM만 관찰합니다.
 *   · prefers-reduced-motion: reduce 이면 이펙트를 띄우지 않습니다(버스트/토글).
 */
(function () {
  "use strict";

  /* 캐릭터별 이펙트 값 — 프리뷰 미니앱 ITEMS 와 동일값 */
  var FX = {
    chick: { fxType: "sparkle", fxTypes: ["sparkle"], fxColor: "#ffe99e", fxColor2: "#ffe99e", glow: "rgba(255,226,138,0.34)", glowStrong: "rgba(255,226,138,0.68)", sheen: "rgba(255,244,196,0.22)" },
    capybara: { fxType: "bubble", fxTypes: ["bubble"], fxColor: "#ffd2b3", fxColor2: "#ffd2b3", glow: "rgba(255,186,138,0.34)", glowStrong: "rgba(255,186,138,0.66)", sheen: "rgba(255,220,192,0.20)" },
    duck: { fxType: "drop", fxTypes: ["drop"], fxColor: "#a8e3ff", fxColor2: "#a8e3ff", glow: "rgba(140,216,255,0.34)", glowStrong: "rgba(140,216,255,0.66)", sheen: "rgba(205,240,255,0.22)" },
    penguin: { fxType: "snow", fxTypes: ["snow"], fxColor: "#dcebff", fxColor2: "#dcebff", glow: "rgba(176,204,255,0.38)", glowStrong: "rgba(176,204,255,0.72)", sheen: "rgba(220,234,255,0.24)" },
    hippo: { fxType: "bubble", fxTypes: ["bubble"], fxColor: "#e2cfff", fxColor2: "#e2cfff", glow: "rgba(204,174,255,0.35)", glowStrong: "rgba(204,174,255,0.68)", sheen: "rgba(232,216,255,0.22)" },
    cat: { fxType: "heart", fxTypes: ["heart"], fxColor: "#ff9fbe", fxColor2: "#ff9fbe", glow: "rgba(255,168,196,0.36)", glowStrong: "rgba(255,168,196,0.70)", sheen: "rgba(255,218,232,0.22)" },
    dog: { fxType: "sparkle", fxTypes: ["sparkle"], fxColor: "#ffdca0", fxColor2: "#ffdca0", glow: "rgba(255,216,150,0.34)", glowStrong: "rgba(255,216,150,0.66)", sheen: "rgba(255,240,206,0.22)" },
    bunny: { fxType: "petal", fxTypes: ["petal"], fxColor: "#ffc4dc", fxColor2: "#ffc4dc", glow: "rgba(255,186,214,0.36)", glowStrong: "rgba(255,186,214,0.70)", sheen: "rgba(255,226,238,0.24)", pc1: "#ffd6e4", pc2: "#ff9ec0", pglow: "rgba(255,168,200,0.58)" },
    otter: { fxType: "shell", fxTypes: ["shell", "drop"], fxColor: "#7fd8f0", fxColor2: "#f5c59c", glow: "rgba(127,216,240,0.34)", glowStrong: "rgba(127,216,240,0.66)", sheen: "rgba(205,240,255,0.22)" },
    hamster: { fxType: "seed", fxTypes: ["seed", "sparkle"], fxColor: "#ffd28a", fxColor2: "#ffd28a", glow: "rgba(255,210,138,0.36)", glowStrong: "rgba(255,210,138,0.70)", sheen: "rgba(255,238,205,0.24)" },
    quokka: { fxType: "leaf", fxTypes: ["leaf", "petal"], fxColor: "#9de0a8", fxColor2: "#ffe09e", glow: "rgba(157,224,168,0.34)", glowStrong: "rgba(157,224,168,0.68)", sheen: "rgba(230,248,214,0.22)", pc1: "#fff1b8", pc2: "#ffd76b", pglow: "rgba(255,224,158,0.60)" }
  };

  /* 떠다니는 장식 16개의 시작 위치/크기/주기 (프리뷰와 동일) */
  var SPOTS = [
    { l: "8%", t: "9%", s: 12, d: 2.8, del: 0 },
    { l: "90%", t: "12%", s: 10, d: 3.3, del: 0.6 },
    { l: "6%", t: "28%", s: 9, d: 3.7, del: 1.2 },
    { l: "92%", t: "34%", s: 13, d: 3.1, del: 0.3 },
    { l: "10%", t: "52%", s: 11, d: 3.6, del: 1.5 },
    { l: "88%", t: "58%", s: 10, d: 3.4, del: 0.9 },
    { l: "14%", t: "74%", s: 15, d: 4.1, del: 0.2 },
    { l: "84%", t: "76%", s: 14, d: 4.4, del: 1.1 },
    { l: "28%", t: "8%", s: 9, d: 3.5, del: 1.7 },
    { l: "62%", t: "7%", s: 11, d: 3.9, del: 0.8 },
    { l: "46%", t: "18%", s: 8, d: 4.2, del: 2.0 },
    { l: "34%", t: "78%", s: 12, d: 4.6, del: 0.5 },
    { l: "54%", t: "80%", s: 13, d: 4.0, del: 1.3 },
    { l: "72%", t: "74%", s: 10, d: 3.8, del: 1.9 },
    { l: "20%", t: "66%", s: 8, d: 4.3, del: 0.4 },
    { l: "78%", t: "24%", s: 9, d: 3.2, del: 1.4 }
  ];

  var LS_KEY = "sseuk_cute_fx";
  var PREFIX = "hq_cute_skin_";
  var SELECTOR = ".card[data-skin], .pvcard, .post-me, .result-pop[data-skin]";
  var root = document.documentElement;

  function reduced() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function readOn() {
    try { return localStorage.getItem(LS_KEY) !== "off"; } catch (e) { return true; }
  }
  var on = readOn();

  function applyRoot() { try { root.setAttribute("data-cute-fx", on ? "on" : "off"); } catch (e) {} }

  function animalOfSkin(id) {
    if (!id || id.indexOf(PREFIX) !== 0) return "";
    var a = id.slice(PREFIX.length);
    return FX[a] ? a : "";
  }
  function animalOfEl(el) {
    if (!el || el.nodeType !== 1) return "";
    var a = animalOfSkin(el.getAttribute("data-skin") || "");
    if (a) return a;
    var m = /(?:^|\s)skin-hq_cute_skin_([a-z]+)(?=\s|$)/.exec(el.getAttribute("class") || "");
    return (m && FX[m[1]]) ? m[1] : "";
  }

  function spotsHTML(f) {
    var types = (f.fxTypes && f.fxTypes.length) ? f.fxTypes : [f.fxType];
    var use = SPOTS;
    if (types.indexOf("snow") >= 0 || types.indexOf("petal") >= 0 || types.indexOf("leaf") >= 0) {
      use = SPOTS.map(function (p, i) { return { l: p.l, t: (4 + (i % 4) * 12) + "%", s: p.s, d: p.d, del: p.del }; });
    }
    var html = "";
    for (var i = 0; i < use.length; i++) {
      var p = use[i];
      var type = types[i % types.length];
      var col = (type === types[0]) ? f.fxColor : (f.fxColor2 || f.fxColor);
      var st = "left:" + p.l + ";top:" + p.t + ";--sz:" + p.s + "px;--dur:" + p.d + "s;--del:" + p.del + "s;--col:" + col + ";";
      if (type === "petal") st += "--pc1:" + (f.pc1 || "#ffd6e4") + ";--pc2:" + (f.pc2 || "#ff9ec0") + ";--pglow:" + (f.pglow || "rgba(255,168,200,0.58)") + ";";
      else if (type === "shell") st += "--col2:" + (f.fxColor2 || f.fxColor) + ";";
      html += '<span class="cute-fx-dot ' + type + '" style="' + st + '"></span>';
    }
    return html;
  }

  function directLayer(el) {
    for (var i = el.children.length - 1; i >= 0; i--) {
      if (el.children[i].className && String(el.children[i].className).indexOf("cute-fx-layer") >= 0) return el.children[i];
    }
    return null;
  }
  function removeLayer(el) {
    var old = directLayer(el);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function decorate(el, a) {
    if (el.getAttribute("data-cute-fx") === a && directLayer(el)) return;
    removeLayer(el);
    var f = FX[a];
    try {
      el.setAttribute("data-cute-fx", a);
      el.style.setProperty("--cute-glow", f.glow);
      el.style.setProperty("--cute-glow-strong", f.glowStrong);
      el.style.setProperty("--cute-sheen", f.sheen);
    } catch (e) {}
    var layer = document.createElement("div");
    layer.className = "cute-fx-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = '<i class="cute-fx-sheen"></i><i class="cute-fx-rim"></i>' + spotsHTML(f);
    el.appendChild(layer);
  }

  function scan(node) {
    if (!node || (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11)) return;
    var list = [];
    if (node.nodeType === 1 && node.matches && node.matches(SELECTOR)) list.push(node);
    if (node.querySelectorAll) {
      var q = node.querySelectorAll(SELECTOR);
      for (var i = 0; i < q.length; i++) list.push(q[i]);
    }
    for (var j = 0; j < list.length; j++) {
      var el = list[j];
      var a = animalOfEl(el);
      if (a) decorate(el, a);
      else if (el.getAttribute("data-cute-fx")) {
        try { el.removeAttribute("data-cute-fx"); el.style.removeProperty("--cute-glow"); el.style.removeProperty("--cute-glow-strong"); el.style.removeProperty("--cute-sheen"); } catch (e) {}
        removeLayer(el);
      }
    }
  }

  /* ── 투표 직후 버스트: #resultPop 이 열릴 때 #rpSeal 자리에서 충격파 + 점 16개 ── */
  function spawnBurst() {
    if (!on || reduced()) return;
    var rp = document.getElementById("resultPop");
    var stage = document.getElementById("stage");
    if (!rp || !stage) return;
    var seal = document.getElementById("rpSeal") || rp;
    var sr = seal.getBoundingClientRect ? seal.getBoundingClientRect() : null;
    var tr = stage.getBoundingClientRect ? stage.getBoundingClientRect() : null;
    if (!sr || !tr || !sr.width || !tr.width) return;
    var x = Math.round(sr.left - tr.left + sr.width / 2);
    var y = Math.round(sr.top - tr.top + sr.height / 2);
    var mc = document.getElementById("myChoice");
    var side = (mc && /(?:^|\s)no(?:\s|$)/.test(mc.className || "")) ? "no" : "yes";
    var color = side === "yes" ? "#6ef0bd" : "#ff8da1";

    var old = stage.querySelectorAll(".cute-shock-ring, .cute-burst-dot");
    for (var o = 0; o < old.length; o++) if (old[o].parentNode) old[o].parentNode.removeChild(old[o]);

    var ring = document.createElement("span");
    ring.className = "cute-shock-ring";
    ring.style.left = x + "px"; ring.style.top = y + "px"; ring.style.color = color;
    ring.setAttribute("aria-hidden", "true");
    stage.appendChild(ring);
    window.setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 640);

    for (var i = 0; i < 16; i++) {
      var ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.2;
      var dist = 68 + Math.random() * 48;
      var dot = document.createElement("span");
      dot.className = "cute-burst-dot";
      dot.style.left = x + "px"; dot.style.top = y + "px";
      dot.style.background = color; dot.style.color = color;
      dot.style.setProperty("--bx", (Math.cos(ang) * dist).toFixed(1) + "px");
      dot.style.setProperty("--by", (Math.sin(ang) * dist).toFixed(1) + "px");
      dot.setAttribute("aria-hidden", "true");
      stage.appendChild(dot);
      (function (d) { window.setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 700); })(dot);
    }
  }

  /* ── 결과 팝업(#resultPop) 열림 감지 + 스킨 클래스 변경 감지 ── */
  function observeResultPop() {
    var rp = document.getElementById("resultPop");
    if (!rp) return;
    var prevOpen = rp.classList.contains("on");
    function check() {
      var a = animalOfEl(rp);
      if (a) decorate(rp, a);
      else if (rp.getAttribute("data-cute-fx")) { rp.removeAttribute("data-cute-fx"); removeLayer(rp); }
      var nowOpen = rp.classList.contains("on");
      if (nowOpen && !prevOpen && a) window.setTimeout(spawnBurst, 90);
      prevOpen = nowOpen;
    }
    if (window.MutationObserver) {
      new MutationObserver(check).observe(rp, { attributes: true, attributeFilter: ["class", "data-skin"] });
    } else {
      window.setInterval(check, 300);
    }
  }

  /* ── ON/OFF 스위치: BGM 시트의 "효과음" 줄 밑에 한 줄 추가 (기존 .bgm-sfx-row/.bgm-sw 스타일 재사용) ── */
  function syncToggle(btn) {
    if (!btn) btn = document.getElementById("cuteFxToggle");
    if (!btn) return;
    if (on) btn.classList.add("on"); else btn.classList.remove("on");
    btn.setAttribute("aria-checked", on ? "true" : "false");
  }
  function setOn(v) {
    on = !!v;
    try { localStorage.setItem(LS_KEY, on ? "on" : "off"); } catch (e) {}
    applyRoot();
    syncToggle();
  }
  function ensureToggle() {
    if (document.getElementById("cuteFxToggle")) return;
    var anchor = document.getElementById("bgmSfxToggle");
    if (!anchor) return;
    var row = anchor.parentNode;
    if (!row || !row.parentNode) return;
    var box = document.createElement("div");
    box.className = "bgm-sfx-row cute-fx-row";
    box.id = "cuteFxRow";
    /* r80.0 i18n applied: 큐트 스킨 이펙트 토글 문구 en/ja (i18n-pack r800.0126/0127/0129) */
    var _cl = (String(document.documentElement.lang || "").toLowerCase().indexOf("en") === 0) ? "en" : ((String(document.documentElement.lang || "").toLowerCase().indexOf("ja") === 0) ? "ja" : "ko");
    var _ct = function (k, ko) { try { if (_cl !== "ko" && window.SSEUK_I18N) { var s = window.SSEUK_I18N.t(k, _cl); if (s && s !== k) return s; } } catch (e) {} return ko; };
    box.innerHTML = '<span class="bgm-sfx-t"><b data-i18n="r800.0126" data-ko="큐트 스킨 이펙트">' + _ct("r800.0126", "큐트 스킨 이펙트") + '</b><span data-i18n="r800.0127" data-ko="큐트 스킨 위에 반짝임·장식이 떠올라요">' + _ct("r800.0127", "큐트 스킨 위에 반짝임·장식이 떠올라요") + '</span></span>' +
      '<button class="bgm-sw" id="cuteFxToggle" type="button" role="switch" aria-checked="' + (on ? "true" : "false") + '" aria-label="' + _ct("r800.0129", "큐트 스킨 이펙트 켜기/끄기") + '" data-i18n-aria="r800.0129" data-ko-aria="큐트 스킨 이펙트 켜기/끄기"><span class="bgm-track"><span class="bgm-knob"></span></span></button>';
    row.parentNode.insertBefore(box, row.nextSibling);
    var btn = box.querySelector("#cuteFxToggle");
    if (btn) btn.addEventListener("click", function () { setOn(!on); });
    syncToggle(btn);
  }

  var scanTimer = 0;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = window.setTimeout(function () { scanTimer = 0; scan(document); }, 60);
  }

  function init() {
    applyRoot();
    scan(document);
    ensureToggle();
    observeResultPop();
    if (window.MutationObserver && document.body) {
      new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
    }
    try { window.SSEUK_CUTE_FX = { data: FX, setOn: setOn, isOn: function () { return on; }, burst: spawnBurst }; } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
