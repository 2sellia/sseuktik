/*!
 * 슥틱(SSEUKTIK) — r77.1 글로벌 질문팩 로더 초안 (global-packs-loader.js) v0.1.0-prep
 * ================================================================
 * 일본 100선(jp_seed_100) + 영미권 100선(en_seed_100) = 200장을 앱 언어(ko/ja/en)에 따라
 * 바로 방에 넣어 주는 경량 클래식 스크립트.
 *
 * · 입력: window.SSEUK_GLOBAL_PACKS_DATA  (global-packs-data.js 가 먼저 로드)
 * · 출력: window.SSEUK_GLOBAL_PACKS       (Node 에서는 module.exports)
 * · 외부 요청 0 · localStorage 접근 0 · DOM 접근 0 · UI 이모지 0 (카드 icon 은 기존 시드 규칙대로)
 * · sseuk-app/ 코드는 이 파일 하나로는 아무것도 바꾸지 않는다(런타임 병합 로더).
 *
 * ── r77.1 적용 훅 (R771_INTEGRATION_NOTES.md 참고) ────────────────
 *   <script src="global-packs-data.js"></script>
 *   <script src="global-packs-loader.js"></script>
 *   // seedApply(list) 안 (index.html 6645행):
 *   SEED_CARDS = window.SSEUK_GLOBAL_PACKS ? window.SSEUK_GLOBAL_PACKS.merge(list, lang) : list;
 *   // 언어 전환 setLang() 뒤: seedApply(마지막으로 받은 한국어 시드 목록) 재호출 또는
 *   //   SEED_CARDS = window.SSEUK_GLOBAL_PACKS.merge(SEED_BASE, lang)
 *   // 결과: ko → 한국어 시드 그대로(팩 0) · ja → JP 100만 · en → EN 100만 (다른 언어 카드 0)
 *
 * ── API 한눈에 ────────────────────────────────────────────────────
 *   GP.VERSION                         "r77.1-prep-1.0.0"
 *   GP.LANGS                           ["ko","ja","en"]
 *   GP.cards                           매핑된 200장 (ko 는 팩 0)
 *   GP.counts()                        { total:200, ko:0, ja:100, en:100 }
 *   GP.forLang("ja")                   그 언어 팩 카드 배열 (ko 는 [])
 *   GP.filterForLang(list, "en")       list 에서 lang(없으면 ko) 이 같은 카드만
 *   GP.langOf(card)                    "ko" | "ja" | "en"
 *   GP.merge(baseList, "ja")           base(한국어 시드 등) → ja 모드용: 타 언어 제거 + JP 100 병합(id 중복 0)
 *   GP.mergeAll(baseList)              필터 없이 base + 200장 id 중복 제거 병합(원래 설계 훅)
 *   GP.setLang("en") / GP.getLang()    현재 앱 언어 기억(기본 = navigator.language 정규화, 실패 시 ko)
 *   GP.mapCard(raw)                    원문 팩 1장 → 시드 카드 1장 (검증 실패 시 null)
 *   GP.init(data)                      window.SSEUK_GLOBAL_PACKS_DATA 대신 직접 주입(Node 테스트용)
 *   GP.stats                           { byLang, byCat, byAge, skipped, hasGid }
 *   GP.RULES                           CAT_MAP · AGE_MAP · ICON_BY_CAT · AUTHOR_BY_LANG · TITLE_BY_LANG
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_GLOBAL_PACKS = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function (root) {
  "use strict";

  var VERSION = "r77.1-prep-1.0.0";
  var LANGS = ["ko", "ja", "en"];
  var DEFAULT_LANG = "ko";

  /* ── 설계서 §1-3 매핑표 ─────────────────────────────────────── */
  var CAT_MAP = {
    "연애·데이트": "카톡/연애",
    "직장·학교": "직장",
    "돈·소비": "소비",
    "친구·인간관계": "인간관계",
    "일상·라이프": "일상"
  };
  var AGE_MAP = { "10s": "10대", "20s": "20대", "30s": "30대", "40s": "40대+" };
  var ICON_BY_CAT = { "카톡/연애": "💬", "직장": "💼", "소비": "💸", "인간관계": "🤝", "일상": "🍽️" };
  /* author · title · ago 는 index.html 이 번역 없이 그대로 그리는 값이라 팩 언어로 현지화한다
     (설계서 §1-3 예시는 JP author '익명_도쿄' / title '신입 배심원' 혼용 → 일본어 UI 에 한글이 뜨므로 현지화로 확정). */
  var AUTHOR_BY_LANG = { ja: "匿名_東京", en: "Anon_US" };
  var TITLE_BY_LANG = { ja: "新米陪審員", en: "New Juror" };
  var AGO_BY_LANG = { ja: "たった今", en: "just now" };
  var AGE_KEYS = ["10대", "20대", "30대", "40대+"];
  var PACK_BY_LANG = { ja: "jp_100", en: "en_100" };
  /* 설계서 §1-3: resolved = est_yes_pct >= 50 ? "yes" : "no" (추정치 기반 · 실측 아님) */
  var RESOLVED_FROM_EST = true;

  var state = {
    cards: [],
    byId: {},
    byLang: { ko: [], ja: [], en: [] },
    stats: {
      total: 0,
      byLang: { ko: 0, ja: 0, en: 0 },
      byCat: { ko: {}, ja: {}, en: {} },
      byAge: { ko: {}, ja: {}, en: {} },
      skipped: [],
      hasGid: 0
    },
    initialized: false,
    currentLang: null
  };

  function normalizeLang(lang) {
    if (typeof lang !== "string") return DEFAULT_LANG;
    var code = lang.trim().toLowerCase().split(/[-_]/)[0];
    return LANGS.indexOf(code) >= 0 ? code : DEFAULT_LANG;
  }

  /** 카드 언어 — lang 필드가 없으면 한국어(기존 시드·서버 피드) */
  function langOf(card) {
    return normalizeLang(card && card.lang);
  }

  function detectLang() {
    try {
      var n = root && root.navigator ? String(root.navigator.language || "").toLowerCase() : "";
      if (n.indexOf("ja") === 0) return "ja";
      if (n.indexOf("en") === 0) return "en";
    } catch (_) {}
    return DEFAULT_LANG;
  }

  function setLang(lang) {
    state.currentLang = normalizeLang(lang);
    return state.currentLang;
  }

  function getLang() {
    if (!state.currentLang) state.currentLang = detectLang();
    return state.currentLang;
  }

  /** 원문 팩 1장(jp_seed_100 / en_seed_100) → 앱 seed 카드 1장. 형식이 어긋나면 null. */
  function mapCard(raw) {
    if (!raw || typeof raw !== "object") return null;
    var id = typeof raw.id === "string" ? raw.id.trim() : "";
    var lang = normalizeLang(raw.lang);
    if (!id || (lang !== "ja" && lang !== "en")) return null;
    var title = typeof raw.title === "string" ? raw.title.trim() : "";
    if (!title) return null;
    var cat = CAT_MAP[raw.category];
    var age = AGE_MAP[raw.age_group];
    if (!cat || !age) return null;
    var est = Number(raw.est_yes_pct);
    if (!isFinite(est)) est = 50;
    est = Math.max(0, Math.min(100, Math.round(est)));
    var yes = est * 10;
    var no = (100 - est) * 10;
    var split = {};
    for (var i = 0; i < AGE_KEYS.length; i++) split[AGE_KEYS[i]] = est;
    var card = {
      id: id,
      cat: cat,
      age: age,
      icon: ICON_BY_CAT[cat],
      author: AUTHOR_BY_LANG[lang],
      title: TITLE_BY_LANG[lang],
      ago: AGO_BY_LANG[lang],
      q: title,
      sub: typeof raw.sub === "string" ? raw.sub : "",
      noLbl: typeof raw.no_label === "string" && raw.no_label ? raw.no_label : (lang === "ja" ? "ナシ" : "Nope"),
      yesLbl: typeof raw.yes_label === "string" && raw.yes_label ? raw.yes_label : (lang === "ja" ? "アリ" : "Yes"),
      yes: yes,
      no: no,
      resolved: RESOLVED_FROM_EST ? (est >= 50 ? "yes" : "no") : null,
      split: split,
      comments: [],
      lang: lang,
      pack: typeof raw.pack === "string" && raw.pack ? raw.pack : PACK_BY_LANG[lang],
      koNote: typeof raw.ko_note === "string" ? raw.ko_note : "",
      estYesPct: est
    };
    if (typeof raw.gid === "string" && raw.gid) card.gid = raw.gid;
    return card;
  }

  function resetState() {
    state.cards = [];
    state.byId = {};
    state.byLang = { ko: [], ja: [], en: [] };
    state.stats = {
      total: 0,
      byLang: { ko: 0, ja: 0, en: 0 },
      byCat: { ko: {}, ja: {}, en: {} },
      byAge: { ko: {}, ja: {}, en: {} },
      skipped: [],
      hasGid: 0
    };
    state.initialized = false;
  }

  /** data = window.SSEUK_GLOBAL_PACKS_DATA 형태 { packs: { ja:[...], en:[...] } } */
  function init(data) {
    resetState();
    var packs = data && data.packs ? data.packs : {};
    var langs = ["ja", "en"];
    for (var li = 0; li < langs.length; li++) {
      var lang = langs[li];
      var arr = Array.isArray(packs[lang]) ? packs[lang] : [];
      for (var i = 0; i < arr.length; i++) {
        var raw = arr[i];
        var card = mapCard(raw);
        if (!card) {
          state.stats.skipped.push({ lang: lang, index: i, id: raw && raw.id ? String(raw.id) : "" });
          continue;
        }
        if (state.byId[card.id]) {
          state.stats.skipped.push({ lang: lang, index: i, id: card.id, reason: "duplicate-id" });
          continue;
        }
        if (card.lang !== lang) {
          state.stats.skipped.push({ lang: lang, index: i, id: card.id, reason: "lang-mismatch" });
          continue;
        }
        state.byId[card.id] = card;
        state.cards.push(card);
        state.byLang[lang].push(card);
        var bc = state.stats.byCat[lang];
        bc[card.cat] = (bc[card.cat] || 0) + 1;
        var ba = state.stats.byAge[lang];
        ba[card.age] = (ba[card.age] || 0) + 1;
        if (card.gid) state.stats.hasGid++;
      }
    }
    state.stats.total = state.cards.length;
    state.stats.byLang.ko = 0;
    state.stats.byLang.ja = state.byLang.ja.length;
    state.stats.byLang.en = state.byLang.en.length;
    state.initialized = true;
    return state.stats;
  }

  function forLang(lang) {
    var L = normalizeLang(lang);
    return state.byLang[L].slice();
  }

  function filterForLang(list, lang) {
    var L = normalizeLang(lang);
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c && langOf(c) === L) out.push(c);
    }
    return out;
  }

  /** 현재 언어 기준: base 중 같은 언어만 남기고 + 그 언어 팩을 id 중복 없이 이어 붙인다. */
  function merge(baseList, lang) {
    var L = normalizeLang(lang === undefined ? getLang() : lang);
    var base = Array.isArray(baseList) ? baseList : [];
    var out = [];
    var seen = {};
    var i, c;
    for (i = 0; i < base.length; i++) {
      c = base[i];
      if (!c || !c.id) continue;
      if (langOf(c) === L && !seen[c.id]) {
        seen[c.id] = 1;
        out.push(c);
      }
    }
    var pack = state.byLang[L];
    for (i = 0; i < pack.length; i++) {
      c = pack[i];
      if (!seen[c.id]) {
        seen[c.id] = 1;
        out.push(c);
      }
    }
    return out;
  }

  /** 필터 없이 base + 200장 id 중복 제거 병합(설계서 원래 훅 · 필터는 별도 호출). */
  function mergeAll(baseList) {
    var base = Array.isArray(baseList) ? baseList : [];
    var out = [];
    var seen = {};
    var i, c;
    for (i = 0; i < base.length; i++) {
      c = base[i];
      if (!c || !c.id || seen[c.id]) continue;
      seen[c.id] = 1;
      out.push(c);
    }
    for (i = 0; i < state.cards.length; i++) {
      c = state.cards[i];
      if (!seen[c.id]) {
        seen[c.id] = 1;
        out.push(c);
      }
    }
    return out;
  }

  function byId(id) {
    return state.byId[id] || null;
  }

  function counts() {
    return { total: state.stats.total, ko: 0, ja: state.stats.byLang.ja, en: state.stats.byLang.en };
  }

  var api = {
    VERSION: VERSION,
    LANGS: LANGS.slice(),
    DEFAULT_LANG: DEFAULT_LANG,
    RULES: {
      CAT_MAP: CAT_MAP,
      AGE_MAP: AGE_MAP,
      ICON_BY_CAT: ICON_BY_CAT,
      AUTHOR_BY_LANG: AUTHOR_BY_LANG,
      TITLE_BY_LANG: TITLE_BY_LANG,
      AGO_BY_LANG: AGO_BY_LANG,
      AGE_KEYS: AGE_KEYS.slice(),
      RESOLVED_FROM_EST: RESOLVED_FROM_EST
    },
    normalizeLang: normalizeLang,
    langOf: langOf,
    mapCard: mapCard,
    init: init,
    setLang: setLang,
    getLang: getLang,
    forLang: forLang,
    filterForLang: filterForLang,
    merge: merge,
    mergeAll: mergeAll,
    byId: byId,
    counts: counts,
    get cards() { return state.cards.slice(); },
    get stats() { return state.stats; }
  };

  /* 로드 시 window.SSEUK_GLOBAL_PACKS_DATA 가 있으면 즉시 매핑 */
  try {
    if (root && root.SSEUK_GLOBAL_PACKS_DATA) init(root.SSEUK_GLOBAL_PACKS_DATA);
  } catch (_) {}

  return api;
});
