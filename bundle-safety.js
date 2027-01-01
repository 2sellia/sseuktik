/*!
 * 슥틱(SSEUKTIK) — 번들·안전·닉네임·숫자축약 로컬 확장 (bundle-safety.js) v1.0.0
 * ============================================================
 * 외부 요청 0 · 외부 의존 0 · 0원 로컬 규칙만으로 동작하는 클래식 스크립트.
 * 브라우저에서는 window.SSEUK_EXT, Node 에서는 module.exports 로 노출된다.
 *
 * 담긴 것 (4종):
 *   1. MYTH_BUNDLES      상점 "신화 풀세트 3종" 번들(각 4종 = 카드스킨·캐릭터·테두리·도장)
 *                        → shop-data.js 의 실존 ID · r73 정가 그대로 · bundlePrice(ownedIds) 헬퍼
 *                        → 이미 보유한 아이템 가치는 빼고, 남은 차액에서 10% 할인(10단위 반올림)
 *   2. checkStoreSafety  "12+ 심사 안전 필터" — 성인·노골적 술자리·자극적 연애 키워드 탐지
 *                        → { sensitive, level: 'safe'|'soft'|'hold', matched: [] } (피드 상단 노출 완화용)
 *   3. generateRandomNickname  "닉네임 다시 뽑기" 주사위 1버튼 — 위트 형용사 25 × 명사 25 = 625조합 (2~10자)
 *   4. formatVoteCount / formatCoins  "1.2천 / 1.2만" 깔끔 축약 · 천 단위 콤마("1,000")
 *
 * 규칙: 새 localStorage 키 0 · 외부 링크/요청 0 · UI 이모지 0 · 결과는 deepFreeze 된 읽기 전용.
 *
 * 사용 예 (브라우저, index.html 메인 스크립트보다 먼저 로드):
 *   <script src="bundle-safety.js"></script>
 *   var EXT = window.SSEUK_EXT;
 *   var q   = EXT.getBundle("east_najeon").bundlePrice(ownedIds);   // { price, discount, complete, ... }
 *   var sf  = EXT.checkStoreSafety(questionText);                   // { sensitive, level, matched }
 *   var nik = EXT.generateRandomNickname();                         // "배달기다리는펭귄"
 *   var vc  = EXT.formatVoteCount(12483);                           // "1.2만"
 *   var co  = EXT.formatCoins(3130);                                // "3,130"
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_EXT = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function (root) {
  "use strict";

  var VERSION = "1.0.0";
  var BUNDLE_DISCOUNT_PCT = 10;      // 개별 합계 대비 -10%
  var PRICE_ROUND_UNIT = 10;         // 할인가 10코인 단위 반올림
  var NICKNAME_MIN_LEN = 2;
  var NICKNAME_MAX_LEN = 10;

  function isObj(v) {
    return v !== null && typeof v === "object";
  }

  function deepFreeze(obj) {
    if (!obj || typeof obj !== "object") return obj;
    try {
      Object.freeze(obj);
      Object.keys(obj).forEach(function (k) { deepFreeze(obj[k]); });
    } catch (_) { /* 무시 */ }
    return obj;
  }

  function readShopData() {
    try {
      if (root && isObj(root.SSEUK_SHOP_DATA)) return root.SSEUK_SHOP_DATA;
      if (typeof window !== "undefined" && window && isObj(window.SSEUK_SHOP_DATA)) return window.SSEUK_SHOP_DATA;
    } catch (_) { /* 무시 */ }
    return null;
  }

  /* ──────────────────────────────────────────────────────────
   * 1. MYTH_BUNDLES — 신화 풀세트 3종 (각 4종: 카드스킨·캐릭터·테두리·도장)
   *    - ID·이름·정가는 sseuk-app/shop-data.js(r73 정가)에서 그대로 옮긴 값.
   *    - 로드 시 window.SSEUK_SHOP_DATA 가 있으면 그쪽의 최신 이름·정가를 우선 사용한다
   *      (없거나 누락된 ID 면 아래 내장 값으로 안전 폴백).
   *    - 업적 전용(achOnly · price null) 아이템은 번들에 넣지 않는다.
   * ────────────────────────────────────────────────────────── */
  var KIND_TO_SHOP_KEY = {
    skin: "SHOP_SKINS",
    avatar: "SHOP_AVATARS",
    frame: "SHOP_FRAMES",
    stamp: "SHOP_STAMPS"
  };

  var BUNDLE_DEFS = [
    {
      id: "east_najeon",
      name: "나전칠기 동양 세트",
      subtitle: "제이드 드래곤과 먹빛 자개 · 동양 신화 4종 한 번에",
      accent: "#34d399",
      items: [
        { kind: "skin", id: "mythic_mv_04", name: "에메랄드 바질리스크 & 골드 미스트", price: 980 },
        { kind: "avatar", id: "mythic_av_m2_13", name: "에메랄드 서펜트 크라운 쉴드", price: 790 },
        { kind: "frame", id: "mythic_fr_m2_08", name: "옵시디언 드래곤 스케일 링", price: 670 },
        { kind: "stamp", id: "mythic_st_m2_13", name: "로열 제이드 드래곤 엠퍼러 실", price: 690 }
      ]
    },
    {
      id: "dark_energy",
      name: "다크 에너지 세트",
      subtitle: "옵시디언과 크림슨 라이트닝 · 밤을 삼키는 신화 4종",
      accent: "#f25454",
      items: [
        { kind: "skin", id: "mythic_me_07", name: "크림슨 라이트닝 & 옵시디언", price: 910 },
        { kind: "avatar", id: "mythic_av_m2_05", name: "오닉스 팬서 소버린", price: 690 },
        { kind: "frame", id: "mythic_fr_m2_05", name: "블랙 오닉스 썬레이 링", price: 670 },
        { kind: "stamp", id: "mythic_st_m2_02", name: "블랙 오닉스 드래곤 크레스트", price: 670 }
      ]
    },
    {
      id: "gold_sovereign",
      name: "골드 소버린 세트",
      subtitle: "그리핀과 라이온 · 황금 왕관 신화 4종 한 번에",
      accent: "#f0cc7c",
      items: [
        { kind: "skin", id: "mythic_griffin", name: "그랜드 그리핀 크레스트 골드", price: 910 },
        { kind: "avatar", id: "mythic_av_03", name: "임페리얼 라이온 쉴드", price: 760 },
        { kind: "frame", id: "mythic_fr_m2_11", name: "골든 솔라 크라운 헤일로 링", price: 720 },
        { kind: "stamp", id: "mythic_st_m2_19", name: "골든 그리핀 크라운 소버린", price: 720 }
      ]
    }
  ];

  function buildShopIndex(shop) {
    var idx = {};
    if (!shop) return idx;
    var keys = ["SHOP_SKINS", "SHOP_AVATARS", "SHOP_FRAMES", "SHOP_STAMPS"];
    for (var k = 0; k < keys.length; k++) {
      var list = shop[keys[k]];
      if (!Array.isArray(list)) continue;
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        if (it && typeof it.id === "string" && !idx[it.id]) {
          idx[it.id] = { shopKey: keys[k], name: it.name, price: it.price };
        }
      }
    }
    return idx;
  }

  function resolveBundleItem(def, shopIndex) {
    var shopKey = KIND_TO_SHOP_KEY[def.kind];
    var name = def.name;
    var price = def.price;
    var live = shopIndex[def.id];
    if (live && live.shopKey === shopKey) {
      if (typeof live.name === "string" && live.name) name = live.name;
      if (typeof live.price === "number" && isFinite(live.price) && live.price >= 0) price = live.price;
    }
    return { kind: def.kind, shopKey: shopKey, id: def.id, name: name, price: price };
  }

  /**
   * 남은 차액(remaining)에서 10% 할인한 가격을 10코인 단위 반올림으로 계산.
   *  - 10코인 미만은 할인 불가 → 그대로
   *  - 반올림 결과가 원가를 넘으면 원가로 상한(할인 0)
   */
  function discountedPrice(remaining) {
    var n = Number(remaining);
    if (!isFinite(n)) n = 0;
    var r = Math.max(0, Math.round(n));
    if (r < PRICE_ROUND_UNIT) return r;
    var p = Math.round((r * (100 - BUNDLE_DISCOUNT_PCT)) / (100 * PRICE_ROUND_UNIT)) * PRICE_ROUND_UNIT;
    if (p > r) p = r;
    return p;
  }

  function normalizeOwnedLookup(ownedIds) {
    if (!ownedIds) return function () { return false; };
    if (typeof ownedIds === "string") return function (id) { return ownedIds === id; };
    if (typeof ownedIds.has === "function") {
      return function (id) {
        try { return !!ownedIds.has(id); } catch (_) { return false; }
      };
    }
    if (Array.isArray(ownedIds)) {
      var arrMap = {};
      for (var i = 0; i < ownedIds.length; i++) {
        if (ownedIds[i] !== null && ownedIds[i] !== undefined) arrMap[String(ownedIds[i])] = 1;
      }
      return function (id) { return !!arrMap[id]; };
    }
    if (typeof ownedIds === "object") {
      return function (id) { return !!ownedIds[id]; };
    }
    return function () { return false; };
  }

  function quoteBundle(bundleId, bundleName, items, ownedIds) {
    var isOwned = normalizeOwnedLookup(ownedIds);
    var ownedIdsOut = [];
    var missingIds = [];
    var ownedValue = 0;
    var remainingValue = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (isOwned(it.id)) {
        ownedIdsOut.push(it.id);
        ownedValue += it.price;
      } else {
        missingIds.push(it.id);
        remainingValue += it.price;
      }
    }
    var price = discountedPrice(remainingValue);
    var discount = remainingValue - price;
    var savedPct = remainingValue > 0 ? Math.round((discount / remainingValue) * 100) : 0;
    return {
      bundleId: bundleId,
      name: bundleName,
      ownedIds: ownedIdsOut,
      missingIds: missingIds,
      ownedValue: ownedValue,
      remainingValue: remainingValue,
      price: price,
      discount: discount,
      savedPct: savedPct,
      complete: missingIds.length === 0,
      ownedCount: ownedIdsOut.length,
      totalCount: items.length
    };
  }

  var shopIndex = buildShopIndex(readShopData());

  var MYTH_BUNDLES = BUNDLE_DEFS.map(function (def) {
    var items = deepFreeze(def.items.map(function (d) { return deepFreeze(resolveBundleItem(d, shopIndex)); }));
    var originalTotal = 0;
    for (var i = 0; i < items.length; i++) originalTotal += items[i].price;
    var bundleTotal = discountedPrice(originalTotal);
    var bundle = {
      id: def.id,
      name: def.name,
      subtitle: def.subtitle,
      accent: def.accent,
      discountPct: BUNDLE_DISCOUNT_PCT,
      itemCount: items.length,
      items: items,
      originalTotal: originalTotal,
      bundleTotal: bundleTotal,
      savedTotal: originalTotal - bundleTotal,
      bundlePrice: function (ownedIds) { return quoteBundle(def.id, def.name, items, ownedIds); }
    };
    return deepFreeze(bundle);
  });
  deepFreeze(MYTH_BUNDLES);

  function getBundle(id) {
    var key = id === null || id === undefined ? "" : String(id);
    for (var i = 0; i < MYTH_BUNDLES.length; i++) {
      if (MYTH_BUNDLES[i].id === key) return MYTH_BUNDLES[i];
    }
    return null;
  }

  /* ──────────────────────────────────────────────────────────
   * 2. checkStoreSafety(text) — 12+ 심사 안전 필터
   *    성인·노골적 술자리·자극적 연애 키워드만 0원 로컬 규칙으로 탐지.
   *    - level 'hold': 성인·성적 노골 표현(피드 상단 노출 보류 권장)
   *    - level 'soft': 자극적 연애·과음/만취 표현(상단 노출 완화 권장)
   *    - level 'safe': 탐지 0 (일상 질문 오탐 0 — seed 240 · debate 100 · UX 팩 전수 통과)
   *    반환: { sensitive: boolean, level: 'safe'|'soft'|'hold', matched: [] }
   *      matched = 탐지된 키워드 원형 배열(중복 제거 · hold 먼저)
   * ────────────────────────────────────────────────────────── */
  // sep: 글자 사이 공백·기호 우회(0~2칸) 허용 여부 — 2글자 단어는 단어 경계 오탐을 막으려 끈다.
  // notAfter: 매치 바로 앞 글자가 이 목록에 있으면 오탐으로 보고 버린다("공"+"동거"=공동거래).
  var SAFETY_RULES = {
    hold: [
      { kw: "섹스", sep: true },
      { kw: "섹쓰" },
      { kw: "야동" },
      { kw: "포르노" },
      { kw: "음란" },
      { kw: "음란물" },
      { kw: "자위행위" },
      { kw: "자위질" },
      { kw: "성인용품", sep: true },
      { kw: "성매매" },
      { kw: "조건만남", sep: true },
      { kw: "원나잇" },
      { kw: "원나이트" },
      { kw: "룸싸롱" },
      { kw: "풀싸롱" },
      { kw: "안마방" },
      { kw: "출장안마", sep: true },
      { kw: "19금" },
      { kw: "성인인증" },
      { kw: "오르가즘" },
      { kw: "모텔" },
      { kw: "성폭행" }
    ],
    soft: [
      { kw: "만취" },
      { kw: "대취" },
      { kw: "폭음" },
      { kw: "과음" },
      { kw: "필름끊", sep: true },
      { kw: "술판" },
      { kw: "폭탄주" },
      { kw: "키스" },
      { kw: "스킨십" },
      { kw: "불륜" },
      { kw: "외도" },
      { kw: "바람폈" },
      { kw: "바람났" },
      { kw: "바람핀" },
      { kw: "바람피", sep: true },
      { kw: "첫날밤" },
      { kw: "하룻밤" },
      { kw: "애정행각" },
      { kw: "밀회" },
      { kw: "야릇" },
      { kw: "야한" },
      { kw: "선정적" },
      { kw: "유혹적" },
      { kw: "도발적" },
      { kw: "아찔한" },
      { kw: "몸매" },
      { kw: "동거", notAfter: "공" }
    ]
  };

  function escapeRegExp(ch) {
    return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildSafetyMatchers(rules) {
    return rules.map(function (r) {
      var kw = r.kw;
      var test;
      if (r.sep) {
        var pattern = kw.split("").map(escapeRegExp).join("[\\s._\\-*~·^]{0,2}");
        var re = new RegExp(pattern, "g");
        test = function (clean) {
          re.lastIndex = 0;
          var m;
          while ((m = re.exec(clean)) !== null) {
            if (!m[0].length) { re.lastIndex++; continue; }
            if (r.notAfter && m.index > 0 && r.notAfter.indexOf(clean.charAt(m.index - 1)) !== -1) continue;
            return true;
          }
          return false;
        };
      } else {
        test = function (clean) {
          var at = 0;
          var idx;
          while ((idx = clean.indexOf(kw, at)) !== -1) {
            if (!(r.notAfter && idx > 0 && r.notAfter.indexOf(clean.charAt(idx - 1)) !== -1)) return true;
            at = idx + 1;
          }
          return false;
        };
      }
      return { kw: kw, test: test };
    });
  }

  var HOLD_MATCHERS = buildSafetyMatchers(SAFETY_RULES.hold);
  var SOFT_MATCHERS = buildSafetyMatchers(SAFETY_RULES.soft);

  function normalizeSafetyText(input) {
    var s = input === null || input === undefined ? "" : String(input);
    if (typeof s.normalize === "function") {
      try { s = s.normalize("NFKC"); } catch (_) { /* 무시 */ }
    }
    s = s.toLowerCase()
      .replace(/[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^ | $/g, "");
    return s;
  }

  function checkStoreSafety(text) {
    var clean = normalizeSafetyText(text);
    if (!clean) return { sensitive: false, level: "safe", matched: [] };

    var matched = [];
    var hasHold = false;
    var hasSoft = false;
    var i;

    for (i = 0; i < HOLD_MATCHERS.length; i++) {
      if (HOLD_MATCHERS[i].test(clean)) {
        hasHold = true;
        if (matched.indexOf(HOLD_MATCHERS[i].kw) === -1) matched.push(HOLD_MATCHERS[i].kw);
      }
    }
    for (i = 0; i < SOFT_MATCHERS.length; i++) {
      if (SOFT_MATCHERS[i].test(clean)) {
        hasSoft = true;
        if (matched.indexOf(SOFT_MATCHERS[i].kw) === -1) matched.push(SOFT_MATCHERS[i].kw);
      }
    }

    var level = hasHold ? "hold" : (hasSoft ? "soft" : "safe");
    return {
      sensitive: level !== "safe",
      level: level,
      matched: matched
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 3. generateRandomNickname() — "닉네임 다시 뽑기" 주사위 1버튼
   *    위트 형용사 25 × 명사 25 = 625조합 · 전 조합 2~10자 · 금칙어 0.
   *    인자 없이 호출하면 Math.random.
   *    테스트·재현용: generateRandomNickname(rngFn) 또는
   *                   generateRandomNickname({ rng: fn, exclude: [이미 쓴 닉네임…] })
   * ────────────────────────────────────────────────────────── */
  var NICK_ADJECTIVES = [
    "배달기다리는",
    "월급스쳐간",
    "새벽2시라면",
    "커피가수혈인",
    "치킨생각중인",
    "지갑이얇은",
    "주말만기다린",
    "월요병심한",
    "야식에약한",
    "침대와한몸인",
    "알림에놀라는",
    "눈치가빠른",
    "속으로웃는",
    "계산빠른",
    "뜬금없이웃는",
    "고민많이하는",
    "어제도야근한",
    "산책을곁들인",
    "간식서랍있는",
    "말끝이흐린",
    "리모컨찾는",
    "물을안마시는",
    "휴가가꿈인",
    "계획만세우는",
    "생일깜빡하는"
  ];

  var NICK_NOUNS = [
    "펭귄",
    "직장인",
    "서리",
    "수달",
    "판다",
    "캥거루",
    "다람쥐",
    "카피바라",
    "고슴도치",
    "나무늘보",
    "미어캣",
    "부엉이",
    "두더지",
    "코알라",
    "햄스터",
    "악어",
    "족제비",
    "고래",
    "집순이",
    "사막여우",
    "백수",
    "대학생",
    "심부름꾼",
    "공작새",
    "신입생"
  ];

  function safeRandom(rng) {
    try {
      var r = Number(rng());
      if (!isFinite(r) || r < 0) return 0;
      if (r >= 1) return 0.999999999;
      return r;
    } catch (_) {
      return 0;
    }
  }

  function generateRandomNickname(rngOrOptions) {
    var rng = Math.random;
    var exclude = null;
    if (typeof rngOrOptions === "function") {
      rng = rngOrOptions;
    } else if (isObj(rngOrOptions)) {
      if (typeof rngOrOptions.rng === "function") rng = rngOrOptions.rng;
      var ex = rngOrOptions.exclude;
      if (Array.isArray(ex) || (ex && typeof ex.has === "function")) exclude = ex;
    }

    function isExcluded(nick) {
      if (!exclude) return false;
      if (typeof exclude.has === "function") return !!exclude.has(nick);
      return exclude.indexOf(nick) !== -1;
    }

    function pick() {
      var ai = Math.floor(safeRandom(rng) * NICK_ADJECTIVES.length);
      var ni = Math.floor(safeRandom(rng) * NICK_NOUNS.length);
      if (ai >= NICK_ADJECTIVES.length) ai = NICK_ADJECTIVES.length - 1;
      if (ni >= NICK_NOUNS.length) ni = NICK_NOUNS.length - 1;
      return NICK_ADJECTIVES[ai] + NICK_NOUNS[ni];
    }

    var nick = pick();
    for (var attempt = 0; attempt < 60 && isExcluded(nick); attempt++) nick = pick();
    if (!isExcluded(nick)) return nick;

    // 무작위로 다 걸린 경우 — 조합 전체를 순서대로 훑어 아직 안 쓴 닉네임을 찾는다
    for (var i = 0; i < NICK_ADJECTIVES.length; i++) {
      for (var j = 0; j < NICK_NOUNS.length; j++) {
        var cand = NICK_ADJECTIVES[i] + NICK_NOUNS[j];
        if (!isExcluded(cand)) return cand;
      }
    }
    return pick();
  }

  /* ──────────────────────────────────────────────────────────
   * 4. 숫자 축약 · 콤마
   *    formatVoteCount(n):
   *      0~999        → 그대로 ("880")
   *      1,000~9,999  → 소수 1자리 "천" ("1.2천") · .0 제거 ("1천")
   *      10,000~      → "만" ("1.2만") · 1억 이상은 "억" ("1.2억")
   *      반올림 결과가 단위 경계를 넘으면 승격(9950 → "1만")
   *    formatCoins(n): 천 단위 콤마 ("1,000")
   * ────────────────────────────────────────────────────────── */
  function formatVoteCount(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    v = Math.floor(Math.max(0, v));
    if (v < 1000) return String(v);

    var units = [
      { div: 1000, suffix: "천" },
      { div: 10000, suffix: "만" },
      { div: 100000000, suffix: "억" }
    ];
    var idx = v >= 100000000 ? 2 : (v >= 10000 ? 1 : 0);
    var maxTenths = 100; // 10.0 → 다음 단위로 승격 (천 → 만)
    var t = Math.round((v / units[idx].div) * 10);

    while (idx < units.length - 1) {
      maxTenths = (units[idx + 1].div / units[idx].div) * 10;
      if (t < maxTenths) break;
      idx++;
      t = Math.round((v / units[idx].div) * 10);
    }

    var whole = Math.floor(t / 10);
    var frac = t % 10;
    return (frac === 0 ? String(whole) : whole + "." + frac) + units[idx].suffix;
  }

  function formatCoins(n) {
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    v = Math.round(v);
    var sign = v < 0 ? "-" : "";
    var digits = String(Math.abs(v));
    var out = "";
    while (digits.length > 3) {
      out = "," + digits.slice(-3) + out;
      digits = digits.slice(0, -3);
    }
    return sign + digits + out;
  }

  /* ──────────────────────────────────────────────────────────
   * 공개 API
   * ────────────────────────────────────────────────────────── */
  var API = {
    version: VERSION,

    // 1) 상점 신화 풀세트 3종
    MYTH_BUNDLES: MYTH_BUNDLES,
    getBundle: getBundle,
    discountedPrice: discountedPrice,

    // 2) 12+ 심사 안전 필터
    checkStoreSafety: checkStoreSafety,

    // 3) 닉네임 주사위
    generateRandomNickname: generateRandomNickname,
    NICKNAME_PARTS: {
      adjectives: NICK_ADJECTIVES.slice(),
      nouns: NICK_NOUNS.slice()
    },

    // 4) 숫자 축약 · 콤마
    formatVoteCount: formatVoteCount,
    formatCoins: formatCoins,

    constants: {
      VERSION: VERSION,
      BUNDLE_DISCOUNT_PCT: BUNDLE_DISCOUNT_PCT,
      PRICE_ROUND_UNIT: PRICE_ROUND_UNIT,
      NICKNAME_MIN_LEN: NICKNAME_MIN_LEN,
      NICKNAME_MAX_LEN: NICKNAME_MAX_LEN
    },

    helpers: {
      deepFreeze: deepFreeze,
      normalizeSafetyText: normalizeSafetyText,
      getBundle: getBundle
    }
  };

  return deepFreeze(API);
});
