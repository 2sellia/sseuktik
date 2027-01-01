/*!
 * 슥틱(SSEUKTIK) — r75~r79 UX·콘텐츠 데이터 팩 (ux-packs.js)
 * ============================================================
 * index.html 보다 먼저 동기 로드하는 클래식 스크립트(외부 요청 0 · 의존성 0).
 * 브라우저에서는 window.SSEUK_UX_PACKS, Node 에서는 module.exports 로 노출된다.
 *
 * 담긴 것 (7종):
 *   1. quickChips      질문 올릴 때 "1초 예시 칩" 3개 × 5주제 = 15개 (20~40자)
 *   2. moodChips       피드 상단 "지금 기분 1탭 #칩" 필터 5종 + 매핑 키워드
 *   3. matchCopy       궁합 리포트 멘트 4구간 × 3변주 = 12종 (0~30% 극과 극 웃긴 멘트 강화)
 *   4. seasonBanners   오늘의 1줄 시즌 배너 8종 (KST 날짜/요일 조건 함수 + 카피)
 *   5. mbtiStats       선택형 MBTI T vs F · J vs P 갈림 시드 멘트 + 비교 템플릿
 *   6. wrappedTemplates 100장 돌파 Wrapped & 매주 일요일 주간 리포트 (일치율 성향 타이틀 5종)
 *   7. dailyDebate     오늘의 1줄 논쟁 30일 순환 큐 + KST 자정 카운트다운 헬퍼
 *
 * 규칙: UI 이모지 0(아이콘은 index.html ICONS 이름만) · 브랜드/외부 링크 0 ·
 *       혐오·성인·정치 0 · 새 localStorage 키 0(상태는 기존 meta 하위 필드로만).
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_UX_PACKS = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  /* ──────────────────────────────────────────────────────────
   * 0. 공통 헬퍼 (KST 시간 · 템플릿 치환 · 딥 프리즈)
   * ────────────────────────────────────────────────────────── */
  var KST_MS = 9 * 60 * 60 * 1000;
  var DAY_MS = 24 * 60 * 60 * 1000;

  function toDate(v) {
    if (v == null) return new Date();
    return v instanceof Date ? v : new Date(v);
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function dayNumOf(y, m, d) {
    return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
  }

  /** 기기 시간대와 무관하게 KST 기준 연·월·일·요일·시각을 뽑는다. 잘못된 날짜면 null. */
  function kstParts(v) {
    var d = toDate(v);
    if (!d || isNaN(d.getTime())) return null;
    var k = new Date(d.getTime() + KST_MS);
    var y = k.getUTCFullYear();
    var m = k.getUTCMonth() + 1;
    var dd = k.getUTCDate();
    return {
      y: y, m: m, d: dd, dow: k.getUTCDay(),
      hh: k.getUTCHours(), mm: k.getUTCMinutes(), ss: k.getUTCSeconds(),
      dayNum: dayNumOf(y, m, dd)
    };
  }

  /** KST 기준 "YYYY-MM-DD" 키. */
  function kstDateKey(v) {
    var p = kstParts(v);
    if (!p) return "";
    return p.y + "-" + pad2(p.m) + "-" + pad2(p.d);
  }

  /** "{token}" 자리를 vars 값으로 치환한다. 없는 토큰은 그대로 둔다. */
  function fillTemplate(tpl, vars) {
    var map = vars || {};
    return String(tpl == null ? "" : tpl).replace(/\{([a-zA-Z0-9_]+)\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(map, key) ? String(map[key]) : m;
    });
  }

  function clampPct(n) {
    var x = Number(n);
    if (!isFinite(x)) x = 0;
    return Math.max(0, Math.min(100, Math.round(x)));
  }

  function deepFreeze(obj, seen) {
    if (!obj || (typeof obj !== "object" && typeof obj !== "function")) return obj;
    if (seen == null) seen = new WeakSet();
    if (seen.has(obj)) return obj;
    seen.add(obj);
    if (typeof obj === "function") { try { Object.freeze(obj); } catch (e) {} return obj; }
    if (Object.isFrozen(obj)) return obj;
    Object.getOwnPropertyNames(obj).forEach(function (k) {
      var val;
      try { val = obj[k]; } catch (e) { return; }
      if (val && (typeof val === "object" || typeof val === "function")) deepFreeze(val, seen);
    });
    Object.freeze(obj);
    return obj;
  }

  /* ──────────────────────────────────────────────────────────
   * 1. quickChips — 질문 올릴 때 "1초 예시 칩" 15개 (5주제 × 3)
   *    text: 20~40자 질문 초안 · cat: UX 팩 주제 키 · appCat: 앱 CATS 값
   * ────────────────────────────────────────────────────────── */
  var QUICK_TOPICS = {
    "소비": { appCat: "소비", color: "#a3e635", icon: "bag" },
    "연애": { appCat: "카톡/연애", color: "#e879f9", icon: "heart" },
    "직장": { appCat: "직장", color: "#60a5fa", icon: "briefcase" },
    "인간관계": { appCat: "인간관계", color: "#fb923c", icon: "users" },
    "일상": { appCat: "일상", color: "#34d399", icon: "coffee" }
  };

  var QUICK_CHIPS = [
    { id: "qc01", cat: "소비", text: "월급 들어오자마자 10만 원은 먼저 질러야 직성이 풀린다?", yesLbl: "지른다", noLbl: "참는다" },
    { id: "qc02", cat: "소비", text: "편의점 1+1 행사, 필요 없어도 일단 사 간다?", yesLbl: "사 간다", noLbl: "지나간다" },
    { id: "qc03", cat: "소비", text: "안 본 지 한 달 된 구독료, 그래도 계속 결제한다?", yesLbl: "계속", noLbl: "해지" },

    { id: "qc04", cat: "연애", text: "연인과 싸운 날, 먼저 연락하는 쪽이 더 사랑하는 걸까?", yesLbl: "먼저 한다", noLbl: "기다린다" },
    { id: "qc05", cat: "연애", text: "데이트 중 친구 전화가 오면 받고 통화한다?", yesLbl: "받는다", noLbl: "나중에" },
    { id: "qc06", cat: "연애", text: "애인 생일 선물, 마음이면 5만 원대도 충분하다?", yesLbl: "충분하다", noLbl: "더 써야" },

    { id: "qc07", cat: "직장", text: "퇴근 10분 전에 얹힌 일, 오늘 안에 끝내고 퇴근한다?", yesLbl: "끝내고", noLbl: "내일" },
    { id: "qc08", cat: "직장", text: "동료가 회의에서 내 공을 가져가면 그 자리에서 말한다?", yesLbl: "말한다", noLbl: "나중에" },
    { id: "qc09", cat: "직장", text: "회식 자리, 두 번째 술자리에는 웬만하면 빠진다?", yesLbl: "빠진다", noLbl: "따라간다" },

    { id: "qc10", cat: "인간관계", text: "친구가 새벽에 고민 상담을 하자고 하면 무조건 받는다?", yesLbl: "받는다", noLbl: "내일" },
    { id: "qc11", cat: "인간관계", text: "단체 채팅방, 생일 축하는 꼭 한 줄 남긴다?", yesLbl: "남긴다", noLbl: "조용히" },
    { id: "qc12", cat: "인간관계", text: "모임에 아는 사람이 하나도 없으면 먼저 말을 건다?", yesLbl: "건다", noLbl: "기다린다" },

    { id: "qc13", cat: "일상", text: "새벽 1시, 배달 앱을 켰으면 결국 뭔가는 시킨다?", yesLbl: "시킨다", noLbl: "닫는다" },
    { id: "qc14", cat: "일상", text: "일기예보에 비가 온다면 빨래는 오늘은 접는다?", yesLbl: "접는다", noLbl: "돌린다" },
    { id: "qc15", cat: "일상", text: "알람을 3개 맞춰 두고도 계속 5분씩 미룬다?", yesLbl: "미룬다", noLbl: "바로 일어난다" }
  ].map(function (c) {
    var t = QUICK_TOPICS[c.cat];
    return {
      id: c.id, cat: c.cat, appCat: t.appCat,
      text: c.text, chars: c.text.length,
      yesLbl: c.yesLbl, noLbl: c.noLbl,
      color: t.color, icon: t.icon
    };
  });

  var QUICK_CHIPS_BY_CAT = { "소비": [], "연애": [], "직장": [], "인간관계": [], "일상": [] };
  QUICK_CHIPS.forEach(function (c) { QUICK_CHIPS_BY_CAT[c.cat].push(c); });

  /** 주제 키(소비·연애·직장·인간관계·일상 또는 앱 값 카톡/연애)로 3개 칩을 돌려준다. */
  function quickChipsFor(cat) {
    var key = cat === "카톡/연애" ? "연애" : cat;
    return QUICK_CHIPS_BY_CAT[key] || QUICK_CHIPS_BY_CAT["소비"];
  }

  /* ──────────────────────────────────────────────────────────
   * 2. moodChips — 피드 상단 "지금 기분 1탭 #칩" 필터 5종
   *    keywords: 질문 text 안에 하나라도 들어 있으면 그 기분으로 매칭
   * ────────────────────────────────────────────────────────── */
  var MOOD_CHIPS = [
    {
      id: "mood_offwork", tag: "퇴근각", label: "#퇴근각",
      icon: "briefcase", color: "#60a5fa",
      line: "일 얘기만 나오면 반응하는 사람 모음",
      keywords: ["퇴근", "야근", "칼퇴", "회식", "출근", "상사", "팀장", "사수", "회사", "업무"]
    },
    {
      id: "mood_dawn", tag: "새벽감성", label: "#새벽감성",
      icon: "clock", color: "#a78bfa",
      line: "밤에 혼자 보면 더 깊게 꽂히는 질문",
      keywords: ["새벽", "밤", "잠이", "불면", "혼자", "한잔"]
    },
    {
      id: "mood_spree", tag: "탕진잼", label: "#탕진잼",
      icon: "wallet", color: "#a3e635",
      line: "지갑 열기 직전의 고민",
      keywords: ["지른다", "산다", "사자", "결제", "용돈", "카드값", "장바구니", "세일", "할부", "택배", "특가", "비싼"]
    },
    {
      id: "mood_love", tag: "연애고민", label: "#연애고민",
      icon: "heart", color: "#e879f9",
      line: "썸부터 이별까지, 마음이 갈리는 질문",
      keywords: ["썸", "연인", "애인", "전남친", "전여친", "고백", "소개팅", "싸우", "답장", "이별", "데이트", "좋아하"]
    },
    {
      id: "mood_blunt", tag: "팩폭원함", label: "#팩폭원함",
      icon: "zap", color: "#fb7185",
      line: "돌려 말하지 않고 바로 따지는 질문",
      keywords: ["솔직", "따진다", "지적", "흉", "선 넘", "말한다", "서운", "화를", "어색"]
    }
  ];

  /** 질문 text 에 매칭되는 기분 #칩 배열을 돌려준다(없으면 빈 배열). */
  function moodChipsForText(text) {
    var t = String(text == null ? "" : text);
    if (!t) return [];
    return MOOD_CHIPS.filter(function (chip) {
      for (var i = 0; i < chip.keywords.length; i++) {
        if (t.indexOf(chip.keywords[i]) !== -1) return true;
      }
      return false;
    });
  }

  /* ──────────────────────────────────────────────────────────
   * 3. matchCopy — 궁합 리포트 멘트 4구간 × 3변주 = 12종
   *    0~30%(극과 극) · 31~55%(티키타카) · 56~80%(찰떡) · 81~100%(소울메이트)
   *    토큰: {score} {link}
   * ────────────────────────────────────────────────────────── */
  var MATCH_TIERS = [
    {
      id: "polar", label: "극과 극", range: "0~30%", min: 0, max: 30,
      icon: "ban", accent: "#fb7185", tone: "funny",
      variants: [
        {
          id: "polar_1",
          title: "이 정도로 안 맞는 것도 재능",
          line: "10번 물으면 10번 다 갈리는 사이 · 서로의 반대편을 대리로 사는 중이에요",
          share: "우리 궁합 {score}% 나옴 ㅋㅋ 이 정도면 거의 평행우주인데, 너라면 몇 % 나올지 해 봐"
        },
        {
          id: "polar_2",
          title: "안 맞아서 더 기억에 남는 사이",
          line: "같은 답 찾는 게 보물찾기 수준 · 싸우기 전에 이미 각자의 길을 걷고 있어요",
          share: "우리 궁합 {score}% · 같은 답 찾기가 보물찾기 수준 ㅋㅋ 너는 나랑 몇 % 나올까?"
        },
        {
          id: "polar_3",
          title: "우주급 정반대, 그래서 더 웃긴 케미",
          line: "취향은 정반대인데 대화는 왜 이렇게 잘 통하는지 모르겠어요 · 서로의 빈칸을 채워 주는 걸지도",
          share: "우리 궁합 {score}% · 취향은 정반대인데 대화는 통하는 이상한 사이 ㅋㅋ 너도 해 봐"
        }
      ]
    },
    {
      id: "tikitaka", label: "티키타카", range: "31~55%", min: 31, max: 55,
      icon: "message", accent: "#22d3ee", tone: "playful",
      variants: [
        {
          id: "tikitaka_1",
          title: "반은 통하고 반은 부딪히는 티키타카",
          line: "대화가 끊이지 않는 이유가 '같아서'가 아니라 '달라서'였어요",
          share: "우리 궁합 {score}% · 반은 통하고 반은 부딪히는데 대화는 안 끊김 ㅋㅋ 너도 해 봐"
        },
        {
          id: "tikitaka_2",
          title: "적당한 긴장감이 매력인 사이",
          line: "취향은 반반, 대화는 찰떡 · 서로 다른 걸 이야기할 때 제일 재밌어요",
          share: "우리 궁합 {score}% · 취향은 반반인데 대화는 찰떡이래 ㅋㅋ 너는 몇 %일까?"
        },
        {
          id: "tikitaka_3",
          title: "알면 알수록 새로워지는 사이",
          line: "겹치는 부분도, 갈리는 부분도 딱 재미있을 만큼만 달라요",
          share: "우리 궁합 {score}% · 알면 알수록 새로워지는 사이래요 ㅋㅋ 너도 해 봐"
        }
      ]
    },
    {
      id: "chaltteok", label: "찰떡", range: "56~80%", min: 56, max: 80,
      icon: "smile", accent: "#34d399", tone: "warm",
      variants: [
        {
          id: "chaltteok_1",
          title: "찰떡 케미 · 말 안 해도 통하는 사이",
          line: "웬만한 선택이 겹쳐요 · 같이 뭐 먹을지 고민이 거의 없겠는데요?",
          share: "우리 궁합 {score}% · 웬만한 선택이 다 겹치는 찰떡 사이래 ㅋㅋ 너도 해 봐"
        },
        {
          id: "chaltteok_2",
          title: "취향이 닮아가는 중",
          line: "10번 중 6~8번은 같은 쪽 · 서로의 취향을 조금씩 섞어도 편한 사이",
          share: "우리 궁합 {score}% · 취향이 닮아가는 중이래 ㅋㅋ 너라면 몇 % 나올까?"
        },
        {
          id: "chaltteok_3",
          title: "같이 놀면 시간 가는 줄 모르는 사이",
          line: "큰 고민만 빼고는 거의 다 통하는 · 함께라면 더 즐거운 케미",
          share: "우리 궁합 {score}% · 같이 놀면 시간 가는 줄 모르는 사이래 ㅋㅋ 너도 해 봐"
        }
      ]
    },
    {
      id: "soulmate", label: "소울메이트", range: "81~100%", min: 81, max: 100,
      icon: "sparkles", accent: "#e5c88e", tone: "glow",
      variants: [
        {
          id: "soulmate_1",
          title: "소울메이트 · 환상의 케미",
          line: "거의 모든 선택이 같아요 · 이 정도면 말 안 해도 서로의 마음이 읽히는 사이",
          share: "우리 궁합 {score}% · 거의 모든 선택이 같다 ㅋㅋ 말 안 해도 통하는 소울메이트래"
        },
        {
          id: "soulmate_2",
          title: "거울처럼 닮은 두 사람",
          line: "취향부터 고민까지 · 서로가 뭘 고를지 미리 알 수 있는 사이",
          share: "우리 궁합 {score}% · 서로가 뭘 고를지 미리 아는 거울 같은 사이래 ㅋㅋ"
        },
        {
          id: "soulmate_3",
          title: "운명 인증된 찰떡",
          line: "10번 중 8~10번 같은 선택 · 주변에서 '너네 진짜 닮았다'는 말을 많이 들을 것 같아요",
          share: "우리 궁합 {score}% · 주변에서 닮았다는 소리 듣겠다 ㅋㅋ 너도 해 봐"
        }
      ]
    }
  ];

  /** 점수(0~100)에 맞는 구간에서 변주 1개를 고른다. seed(없으면 0)로 3변주 중 하나를 결정적으로 고른다. */
  function pickMatchCopy(score, seed) {
    var s = clampPct(score);
    var tier = MATCH_TIERS[MATCH_TIERS.length - 1];
    for (var i = 0; i < MATCH_TIERS.length; i++) {
      if (s >= MATCH_TIERS[i].min && s <= MATCH_TIERS[i].max) { tier = MATCH_TIERS[i]; break; }
    }
    var n = tier.variants.length;
    var idx = seed == null ? 0 : Math.abs(Math.floor(Number(seed) || 0)) % n;
    var v = tier.variants[idx];
    return {
      score: s, tier: tier.id, tierLabel: tier.label, range: tier.range,
      min: tier.min, max: tier.max, tone: tier.tone, icon: tier.icon, accent: tier.accent,
      variantId: v.id, variantIndex: idx,
      title: v.title, line: v.line, share: v.share
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 4. seasonBanners — 오늘의 1줄 시즌 배너 8종 (KST 기준 조건 함수)
   *    pick(date) 은 priority 가 가장 높은 1개를 돌려준다(없으면 null).
   *    설날은 음력이라 2025~2032 설날 날짜 표를 둔다(필요 시 표만 늘리면 됨).
   * ────────────────────────────────────────────────────────── */
  var SEOLLAL_DATES = {
    2025: "01-29", 2026: "02-17", 2027: "02-06", 2028: "01-26",
    2029: "02-13", 2030: "02-03", 2031: "01-23", 2032: "02-11"
  };

  function isSeollalWindow(p) {
    var years = [p.y - 1, p.y, p.y + 1];
    for (var i = 0; i < years.length; i++) {
      var mmdd = SEOLLAL_DATES[years[i]];
      if (!mmdd) continue;
      var parts = mmdd.split("-");
      var dn = dayNumOf(years[i], Number(parts[0]), Number(parts[1]));
      if (Math.abs(p.dayNum - dn) <= 1) return true;
    }
    return false;
  }

  var SEASON_BANNERS = [
    {
      id: "newyear", name: "새해", icon: "sparkles", accent: "#e5c88e", priority: 95,
      copy: "{year}년 첫 선택 · 올해는 어느 쪽을 더 고를까요?",
      sub: "새해 첫 스와이프 한 장",
      when: function (date) { var p = kstParts(date); return !!p && p.m === 1 && p.d <= 3; }
    },
    {
      id: "seollal", name: "설날", icon: "coin", accent: "#fb7185", priority: 100,
      copy: "설날 연휴, 온 가족이 모여도 취향은 반반이에요",
      sub: "세뱃돈만큼 커지는 고민",
      when: function (date) { var p = kstParts(date); return !!p && isSeollalWindow(p); }
    },
    {
      id: "valentine", name: "발렌타인", icon: "heart", accent: "#e879f9", priority: 90,
      copy: "발렌타인, 초콜릿보다 고르기 어려운 오늘의 한 표",
      sub: "마음을 고르는 하루",
      when: function (date) { var p = kstParts(date); return !!p && p.m === 2 && p.d >= 13 && p.d <= 14; }
    },
    {
      id: "whiteday", name: "화이트데이", icon: "smile", accent: "#fbbf24", priority: 90,
      copy: "화이트데이, 받은 마음을 돌려줄 오늘의 질문",
      sub: "답례를 고르는 하루",
      when: function (date) { var p = kstParts(date); return !!p && p.m === 3 && p.d >= 13 && p.d <= 14; }
    },
    {
      id: "weekendNight", name: "주말 밤", icon: "music", accent: "#a78bfa", priority: 45,
      copy: "주말 밤, 잠들기 아쉬워 한 장 더 넘기는 시간",
      sub: "내일 아침은 내일의 나에게",
      when: function (date) {
        var p = kstParts(date);
        if (!p) return false;
        return (p.dow === 5 && p.hh >= 22) || ((p.dow === 6 || p.dow === 0) && p.hh >= 18);
      }
    },
    {
      id: "friday", name: "금요일 퇴근", icon: "zap", accent: "#60a5fa", priority: 60,
      copy: "금요일 퇴근, 가방 던지고 한 장 더 넘기는 시간",
      sub: "이번 주도 수고했어요",
      when: function (date) { var p = kstParts(date); return !!p && p.dow === 5 && p.hh >= 17 && p.hh < 22; }
    },
    {
      id: "summerNight", name: "여름밤", icon: "flame", accent: "#22d3ee", priority: 50,
      copy: "여름밤, 선풍기 앞에서 넘기는 한 장의 시원한 선택",
      sub: "더운 밤일수록 선택은 과감해진다",
      when: function (date) {
        var p = kstParts(date);
        if (!p) return false;
        return (p.m === 6 || p.m === 7 || p.m === 8) && (p.hh >= 19 || p.hh < 3);
      }
    },
    {
      id: "yearend", name: "연말", icon: "calendar", accent: "#e5c88e", priority: 80,
      copy: "올해 마지막 한 주 · 나의 선택을 돌아보는 시간",
      sub: "한 해를 한 장씩 정리해요",
      when: function (date) { var p = kstParts(date); return !!p && p.m === 12 && p.d >= 24; }
    }
  ];

  var SEASON_FALLBACK = {
    id: "default", name: "오늘", icon: "sparkles", accent: "#e5c88e", priority: 0,
    copy: "오늘의 한 표, 당신의 선택은?",
    sub: "한 장 넘기면 취향이 보여요",
    when: function () { return true; }
  };

  var SEASON_ORDERED = SEASON_BANNERS.slice().sort(function (a, b) { return b.priority - a.priority; });

  /** KST 오늘에 맞는 시즌 배너 1개. 맞는 시즌이 없으면 null. */
  function pickSeasonBanner(date) {
    var p = kstParts(date);
    if (!p) return null;
    for (var i = 0; i < SEASON_ORDERED.length; i++) {
      var b = SEASON_ORDERED[i];
      var ok = false;
      try { ok = !!b.when(date == null ? new Date() : date); } catch (e) { ok = false; }
      if (ok) return b;
    }
    return null;
  }

  /** 배너 카피의 {year} {month} {day} 를 KST 날짜로 채운다. banner 가 null 이면 기본 배너. */
  function formatSeasonBanner(banner, date) {
    var p = kstParts(date);
    var b = banner || SEASON_FALLBACK;
    return fillTemplate(b.copy, p ? { year: p.y, month: p.m, day: p.d } : { year: "올해", month: "", day: "" });
  }

  /* ──────────────────────────────────────────────────────────
   * 5. mbtiStats — 선택형 MBTI T vs F / J vs P 갈림 시드 멘트 & 비교 템플릿
   *    선택 안 해도 기본 화면 100% 유지 · 서버 전송 0 (기기 저장만)
   * ────────────────────────────────────────────────────────── */
  var MBTI_AXES = [
    {
      id: "TF", title: "T vs F",
      a: { code: "T", name: "팩트파", line: "결론과 해결이 먼저", icon: "target", color: "#60a5fa" },
      b: { code: "F", name: "마음파", line: "공감과 기분이 먼저", icon: "heart", color: "#fb7185" }
    },
    {
      id: "JP", title: "J vs P",
      a: { code: "J", name: "계획파", line: "미리 정해 두는 게 편해요", icon: "calendar", color: "#a3e635" },
      b: { code: "P", name: "즉흥파", line: "그때그때가 재밌어요", icon: "zap", color: "#fbbf24" }
    }
  ];

  var MBTI_SEED_PROMPTS = {
    TF: [
      { id: "mbti_tf_1", q: "친구가 힘들다고 하면 위로보다 원인부터 짚어 준다?", yesSide: "T", yesLbl: "원인부터", noLbl: "위로부터", note: "해결이 필요한 쪽과 마음이 필요한 쪽" },
      { id: "mbti_tf_2", q: "영화가 앞뒤가 안 맞으면 끝까지 따져 본다?", yesSide: "T", yesLbl: "따진다", noLbl: "넘어간다", note: "설정 오류도 그냥 지나칠 수 있는지" },
      { id: "mbti_tf_3", q: "결정할 때 손익보다 기분이 먼저다?", yesSide: "F", yesLbl: "기분 먼저", noLbl: "손익 먼저", note: "계산기와 마음 사이" },
      { id: "mbti_tf_4", q: "싸운 뒤엔 이유보다 서운했던 마음을 먼저 말한다?", yesSide: "F", yesLbl: "마음 먼저", noLbl: "이유 먼저", note: "화해의 순서" },
      { id: "mbti_tf_5", q: "친구가 울면 해결책보다 조용한 위로부터 건넨다?", yesSide: "F", yesLbl: "위로부터", noLbl: "해결부터", note: "우는 사람 앞에서의 첫마디" }
    ],
    JP: [
      { id: "mbti_jp_1", q: "여행 전날 밤, 짐을 다 싸 두고 잠든다?", yesSide: "J", yesLbl: "싸 두고", noLbl: "아침에", note: "출발 전날 책상 위" },
      { id: "mbti_jp_2", q: "약속 장소에 5분 먼저 도착하면 근처를 서성인다?", yesSide: "J", yesLbl: "먼저 도착", noLbl: "딱 맞춰", note: "시간을 지키는 방식" },
      { id: "mbti_jp_3", q: "할 일이 생기면 메모부터 하고 하나씩 지운다?", yesSide: "J", yesLbl: "메모부터", noLbl: "일단 시작", note: "머릿속 정리의 방식" },
      { id: "mbti_jp_4", q: "주말 계획은 그때그때 기분 따라 정하는 게 좋다?", yesSide: "P", yesLbl: "그때그때", noLbl: "미리 정해", note: "주말 아침 눈을 떴을 때" },
      { id: "mbti_jp_5", q: "여행지에 도착하고 나서 맛집을 검색하기 시작한다?", yesSide: "P", yesLbl: "도착해서", noLbl: "미리 검색", note: "여행 준비의 시작점" }
    ]
  };

  var MBTI_MIN_VOTES = 5;

  var MBTI_COMPARE = {
    TF: [
      "지금 이 질문, {aCode} {aPct}% vs {bCode} {bPct}% — 오늘은 {winner} 쪽이 더 많아요",
      "{aCode} {aCount}표 · {bCode} {bCount}표 · 총 {total}표가 갈렸어요",
      "{winner} {winPct}% vs {loser} {losePct}% · 차이는 딱 {gap}%p, 팽팽한 갈림이에요",
      "머리로 고른 사람과 마음으로 고른 사람이 {gap}%p 차이로 갈렸어요"
    ],
    JP: [
      "지금 이 질문, {aCode} {aPct}% vs {bCode} {bPct}% — 오늘은 {winner} 쪽이 더 많아요",
      "{aCode} {aCount}표 · {bCode} {bCount}표 · 계획과 즉흥이 {gap}%p 차이로 갈렸어요",
      "{winner} {winPct}% · {loser} {losePct}% · 미리 정한 쪽과 그때그때 쪽의 대결",
      "주말을 대하는 두 가지 방식이 {aPct}% vs {bPct}%로 갈렸어요"
    ],
    tie: [
      "딱 반반! {aCode} {aPct}% · {bCode} {bPct}% — 오늘은 아무도 못 이겼어요",
      "{aCount}표 vs {bCount}표, {aCode}와 {bCode}가 정확히 반으로 갈렸어요"
    ],
    waiting: [
      "아직 표가 모자라요 · {need}표만 더 모이면 갈림이 보여요",
      "지금은 {aCount}표 vs {bCount}표 · {need}표 더 모이면 비교가 열려요"
    ]
  };

  var MBTI_OPT_IN = {
    title: "MBTI 갈림 보기 (선택)",
    line: "T·F / J·P 중 어느 쪽인지 골라 두면 질문마다 어떻게 갈리는지 보여 드려요. 안 골라도 앱은 그대로예요.",
    privacyNote: "고른 값은 이 기기에만 저장되고 어디에도 보내지 않아요.",
    toggleOn: "T·F / J·P 선택하기",
    toggleOff: "선택 바꾸기",
    skipLabel: "안 할래요",
    acceptLabel: "골라 볼게요",
    empty: "아직 MBTI를 고르지 않았어요 · 고르면 질문 결과에 갈림 비교가 붙어요"
  };

  function mbtiAxis(axisId) {
    for (var i = 0; i < MBTI_AXES.length; i++) if (MBTI_AXES[i].id === axisId) return MBTI_AXES[i];
    return null;
  }

  /** 모든 MBTI 시드 질문 10개를 평평한 배열로 돌려준다(TF 5 + JP 5). */
  function allMbtiPrompts() {
    return MBTI_SEED_PROMPTS.TF.concat(MBTI_SEED_PROMPTS.JP);
  }

  /**
   * 집계 비교 멘트 1개를 만든다.
   * formatCompare("TF", 12, 8, 0) → { ready:true, aPct:60, bPct:40, winner:"T", text:"…" }
   * 표가 minVotes 미만이면 ready:false 와 "N표만 더" 문구를 돌려준다.
   */
  function formatCompare(axisId, aCount, bCount, variant) {
    var axis = mbtiAxis(axisId) || MBTI_AXES[0];
    var a = Math.max(0, Math.floor(Number(aCount) || 0));
    var b = Math.max(0, Math.floor(Number(bCount) || 0));
    var total = a + b;
    var v = variant == null ? total : Math.abs(Math.floor(Number(variant) || 0));

    if (total < MBTI_MIN_VOTES) {
      var need = MBTI_MIN_VOTES - total;
      var wt = MBTI_COMPARE.waiting[v % MBTI_COMPARE.waiting.length];
      var wvars = {
        axisTitle: axis.title, aCode: axis.a.code, bCode: axis.b.code,
        aName: axis.a.name, bName: axis.b.name, aCount: a, bCount: b, total: total, need: need
      };
      return {
        axisId: axis.id, ready: false, total: total, need: need,
        aCount: a, bCount: b, aPct: 0, bPct: 0, gap: 0, tie: false,
        winner: null, loser: null, winnerName: "", loserName: "", winPct: 0, losePct: 0,
        template: wt, text: fillTemplate(wt, wvars)
      };
    }

    var aPct = Math.round((a / total) * 100);
    var bPct = 100 - aPct;
    var tie = a === b;
    var winnerIsA = a > b;
    var w = tie ? null : (winnerIsA ? axis.a : axis.b);
    var l = tie ? null : (winnerIsA ? axis.b : axis.a);
    var winPct = tie ? aPct : (winnerIsA ? aPct : bPct);
    var losePct = tie ? bPct : (winnerIsA ? bPct : aPct);
    var list = tie ? MBTI_COMPARE.tie : (MBTI_COMPARE[axis.id] || MBTI_COMPARE.TF);
    var tpl = list[v % list.length];
    var vars = {
      axisTitle: axis.title,
      aCode: axis.a.code, bCode: axis.b.code,
      aName: axis.a.name, bName: axis.b.name,
      aCount: a, bCount: b, total: total,
      aPct: aPct, bPct: bPct,
      gap: Math.abs(aPct - bPct),
      winner: w ? w.code : "", loser: l ? l.code : "",
      winnerName: w ? w.code + " " + w.name : "", loserName: l ? l.code + " " + l.name : "",
      winPct: winPct, losePct: losePct
    };
    return {
      axisId: axis.id, ready: true, total: total, need: 0,
      aCount: a, bCount: b, aPct: aPct, bPct: bPct, gap: Math.abs(aPct - bPct), tie: tie,
      winner: w ? w.code : null, loser: l ? l.code : null,
      winnerName: vars.winnerName, loserName: vars.loserName,
      winPct: winPct, losePct: losePct,
      template: tpl, text: fillTemplate(tpl, vars)
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 6. wrappedTemplates — 100장 돌파 Wrapped & 매주 일요일 주간 리포트
   *    성향 타이틀 5종: 유니콘 소수파 · 반골 기질 · 균형 장인 · 현실파 · 트렌드 선도자
   *    토큰: {title} {agreePct} {yesPct} {noPct} {votes} {topCat} {topCatPct}
   *          {minorityQuestion} {minorityPct} {bestCombo} {need}
   * ────────────────────────────────────────────────────────── */
  var WRAPPED_TITLE_TIERS = [
    {
      id: "unicorn", title: "유니콘 소수파", range: "0~20%", min: 0, max: 20,
      icon: "sparkles", color: "#e879f9", token: "orchid",
      line: "남들이 안 고르는 쪽에서 정답을 찾는 사람",
      desc: "다수파와 거의 반대로 움직여요. 남들이 못 보는 쪽을 보는 유니콘 같은 눈이에요."
    },
    {
      id: "rebel", title: "반골 기질", range: "21~40%", min: 21, max: 40,
      icon: "zap", color: "#fb7185", token: "coral",
      line: "남들이 가는 길이 영 못 미덥다",
      desc: "다수가 YES를 골라도 내가 아니다 싶으면 NO. 남들이 가는 길에 '왜?'를 붙이는 소수파예요."
    },
    {
      id: "balance", title: "균형 장인", range: "41~60%", min: 41, max: 60,
      icon: "scale", color: "#22d3ee", token: "cyan",
      line: "반은 따르고 반은 내 고집대로",
      desc: "절반은 다수파와 같고 절반은 달라요. 어느 쪽에도 치우치지 않는 밸런서예요."
    },
    {
      id: "realist", title: "현실파", range: "61~80%", min: 61, max: 80,
      icon: "target", color: "#60a5fa", token: "blue",
      line: "웬만하면 다수파와 같은 쪽",
      desc: "웬만한 질문에서는 다수파와 같은 선택. 사람들의 눈치를 잘 읽는 현실주의자예요."
    },
    {
      id: "trend", title: "트렌드 선도자", range: "81~100%", min: 81, max: 100,
      icon: "crown", color: "#e5c88e", token: "gold",
      line: "내 선택이 곧 여론",
      desc: "어느 질문에서나 다수파와 같은 쪽. 사람들의 마음을 먼저 읽는 트렌드 선도자예요."
    }
  ];

  /** 다수파 일치율(0~100)에 맞는 성향 타이틀 티어를 돌려준다. 숫자가 아니면 null. */
  function pickWrappedTitle(agreePct) {
    var n = Number(agreePct);
    if (!isFinite(n)) return null;
    var s = clampPct(n);
    for (var i = 0; i < WRAPPED_TITLE_TIERS.length; i++) {
      if (s >= WRAPPED_TITLE_TIERS[i].min && s <= WRAPPED_TITLE_TIERS[i].max) return WRAPPED_TITLE_TIERS[i];
    }
    return WRAPPED_TITLE_TIERS[WRAPPED_TITLE_TIERS.length - 1];
  }

  var WRAPPED_100 = {
    id: "wrapped100",
    threshold: 100,
    eyebrow: "100장 돌파 기념",
    headline: "100장을 넘긴 당신의 선택 결산",
    subLines: [
      "넘길수록 취향이 또렷해졌어요",
      "이쯤 되면 나도 내 취향을 알 만해요"
    ],
    metrics: [
      { key: "yesPct", label: "YES 인간", template: "YES {yesPct}% · NO {noPct}%" },
      { key: "topCat", label: "최애 주제", template: "{topCat} · {topCatPct}%" },
      { key: "agreePct", label: "평균 일치율", template: "다수파와 {agreePct}% 일치" },
      { key: "minority", label: "최고 소수파 픽", template: "{minorityQuestion} · 동의 {minorityPct}%" },
      { key: "bestCombo", label: "최고 콤보", template: "{bestCombo}연속" }
    ],
    footerLines: [
      "슥틱 · SSEUKTIK",
      "100장 돌파 결산 카드"
    ],
    shareTemplates: [
      "슥틱 100장 Wrapped — 나는 {title}, 다수파와 {agreePct}% 일치래요 · 너도 해 볼래?",
      "100장 넘기고 결산해 봤어요 · YES {yesPct}% · 최애 주제 {topCat} · 내 성향은 {title}",
      "나는 {title} ({agreePct}%) · 100장 결산 카드를 뽑아 봤어요"
    ],
    nextThresholdHints: {
      "200": "200장까지 100장 남았어요",
      "300": "300장까지 200장 남았어요"
    }
  };

  var WEEKLY_REPORT = {
    id: "weeklyReport",
    title: "내 주간 리포트",
    cadenceLabel: "매주 일요일 업데이트",
    minVotes: 5,
    headline: "이번 주 나의 선택",
    empty: "이번 주 기록이 아직 없어요 · 한 장만 넘겨도 주간 리포트가 시작돼요",
    notEnough: "{need}장만 더 넘기면 이번 주 리포트가 열려요",
    lines: [
      "이번 주 {votes}장 · YES {yesPct}% / NO {noPct}%",
      "다수파와 {agreePct}% 일치 · 이번 주 나는 {title}",
      "가장 많이 고른 주제는 {topCat}",
      "이번 주 최고 콤보는 {bestCombo}연속"
    ],
    shareTemplates: [
      "이번 주 나는 {votes}장 · YES {yesPct}% · {title} ({agreePct}%) — 슥틱 주간 리포트",
      "매주 일요일 내 선택 되돌아보기 · 이번 주는 {title} ({agreePct}%)"
    ]
  };

  /* ──────────────────────────────────────────────────────────
   * 7. dailyDebate — 오늘의 1줄 논쟁 30일 순환 큐 + KST 자정 카운트다운
   *    indexForDate(date) = KST 날짜의 일수 % 30 → 하루마다 다음 칸, 30일이면 한 바퀴
   * ────────────────────────────────────────────────────────── */
  var DAILY_DEBATE_QUEUE = [
    { id: "dd001", cat: "소비", text: "월급날, 통장 잔고부터 확인한다?", yesLbl: "확인", noLbl: "나중에" },
    { id: "dd002", cat: "소비", text: "세일 중이면 안 필요해도 장바구니에 담아 둔다?", yesLbl: "담아 둬", noLbl: "그냥 봐" },
    { id: "dd003", cat: "소비", text: "커피값 아끼려고 커피머신을 먼저 산다?", yesLbl: "산다", noLbl: "사 먹어" },
    { id: "dd004", cat: "소비", text: "3년 넘게 안 쓴 물건은 미련 없이 버린다?", yesLbl: "버려", noLbl: "보관" },
    { id: "dd005", cat: "소비", text: "모으는 재미가 쓰는 재미보다 크다?", yesLbl: "모아", noLbl: "써" },
    { id: "dd006", cat: "소비", text: "빌려준 만 원을 잊은 친구에게 먼저 말한다?", yesLbl: "말해", noLbl: "넘어가" },

    { id: "dd007", cat: "연애", text: "싸운 날은 잠들기 전에 꼭 화해해야 한다?", yesLbl: "오늘 안에", noLbl: "내일에" },
    { id: "dd008", cat: "연애", text: "썸 단계에서는 먼저 고백하는 쪽이 유리하다?", yesLbl: "먼저", noLbl: "기다려" },
    { id: "dd009", cat: "연애", text: "연인이라도 하루 1시간 혼자만의 시간이 필요하다?", yesLbl: "필요해", noLbl: "같이" },
    { id: "dd010", cat: "연애", text: "기념일 선물, 가격보다 마음이 먼저다?", yesLbl: "마음", noLbl: "가격도" },
    { id: "dd011", cat: "연애", text: "애인에게 이성 친구가 있으면 신경 쓰인다?", yesLbl: "신경 써", noLbl: "괜찮아" },
    { id: "dd012", cat: "연애", text: "마음이 식으면 이유를 말하고 정리한다?", yesLbl: "말하고", noLbl: "조용히" },

    { id: "dd013", cat: "직장", text: "월요일 아침, 일주일 계획부터 세운다?", yesLbl: "계획부터", noLbl: "일단 시작" },
    { id: "dd014", cat: "직장", text: "야근 수당이 없으면 못 끝낼 일도 퇴근한다?", yesLbl: "퇴근", noLbl: "끝내고" },
    { id: "dd015", cat: "직장", text: "퇴근 후 업무 연락은 다음 날 아침에 답한다?", yesLbl: "아침에", noLbl: "바로" },
    { id: "dd016", cat: "직장", text: "애매한 지시는 끝까지 캐묻고 시작한다?", yesLbl: "캐물어", noLbl: "알아서" },
    { id: "dd017", cat: "직장", text: "점심시간에는 업무 얘기를 안 하는 게 좋다?", yesLbl: "조용히", noLbl: "편해" },
    { id: "dd018", cat: "직장", text: "이직 고민이 들면 연봉부터 비교한다?", yesLbl: "연봉부터", noLbl: "일부터" },

    { id: "dd019", cat: "인간관계", text: "친구가 내 흉을 본 걸 알면 바로 따진다?", yesLbl: "따져", noLbl: "넘어가" },
    { id: "dd020", cat: "인간관계", text: "모임에서 대화가 끊기면 내가 먼저 화제를 바꾼다?", yesLbl: "내가", noLbl: "기다려" },
    { id: "dd021", cat: "인간관계", text: "오랜만에 만난 친구와 어색하면 끝까지 어색하다?", yesLbl: "어색해", noLbl: "금방 풀려" },
    { id: "dd022", cat: "인간관계", text: "축의금은 친한 정도에 따라 확실히 다르게 낸다?", yesLbl: "다르게", noLbl: "비슷하게" },
    { id: "dd023", cat: "인간관계", text: "답장이 늦으면 상대가 나를 싫어한다고 생각한다?", yesLbl: "그렇게", noLbl: "아니야" },
    { id: "dd024", cat: "인간관계", text: "필요할 때만 연락하는 친구는 정리한다?", yesLbl: "정리", noLbl: "그대로" },

    { id: "dd025", cat: "일상", text: "아침에 눈을 뜨면 스마트폰부터 본다?", yesLbl: "폰부터", noLbl: "세수부터" },
    { id: "dd026", cat: "일상", text: "일기예보가 흐리면 빨래는 다음 날로 미룬다?", yesLbl: "미뤄", noLbl: "돌려" },
    { id: "dd027", cat: "일상", text: "새벽에 배달 앱을 켰으면 결국 뭔가는 시킨다?", yesLbl: "시켜", noLbl: "닫아" },
    { id: "dd028", cat: "일상", text: "휴일 오후, 아무 계획 없이 누워 있으면 행복하다?", yesLbl: "행복", noLbl: "심심" },
    { id: "dd029", cat: "일상", text: "장 보다 빠뜨린 게 있으면 그 자리에서 다시 산다?", yesLbl: "다시 가", noLbl: "다음에" },
    { id: "dd030", cat: "일상", text: "잠들기 전 30분은 꼭 스마트폰을 본다?", yesLbl: "본다", noLbl: "안 봐" }
  ];

  var DEBATE_CYCLE_DAYS = DAILY_DEBATE_QUEUE.length; // 30

  /** KST 날짜 기준 0~29 순환 인덱스. 하루 지나면 정확히 다음 칸으로 넘어간다. */
  function debateIndexForDate(date) {
    var p = kstParts(date);
    if (!p) return 0;
    return ((p.dayNum % DEBATE_CYCLE_DAYS) + DEBATE_CYCLE_DAYS) % DEBATE_CYCLE_DAYS;
  }

  /** 오늘의 1줄 논쟁 1개(원본 객체 + dateKey/index 정보). */
  function debateForDate(date) {
    var idx = debateIndexForDate(date);
    var item = DAILY_DEBATE_QUEUE[idx];
    var out = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) out[k] = item[k];
    out.index = idx;
    out.dateKey = kstDateKey(date);
    return out;
  }

  /** 다음 KST 자정까지 남은 시간. { ms, totalSec, hh, mm, ss, text:"HH:MM:SS", nextDateKey } */
  function kstMidnightCountdown(now) {
    var d = toDate(now);
    if (!d || isNaN(d.getTime())) d = new Date();
    var p = kstParts(d);
    var k = new Date(d.getTime() + KST_MS);
    var nextMidUtc = Date.UTC(p.y, p.m - 1, p.d + 1, 0, 0, 0);
    var ms = nextMidUtc - k.getTime();
    if (ms < 0) ms = 0;
    var totalSec = Math.floor(ms / 1000);
    var hh = Math.floor(totalSec / 3600);
    var mm = Math.floor((totalSec % 3600) / 60);
    var ss = totalSec % 60;
    return {
      ms: ms, totalSec: totalSec, hh: hh, mm: mm, ss: ss,
      text: pad2(hh) + ":" + pad2(mm) + ":" + pad2(ss),
      nextDateKey: kstDateKey(new Date(d.getTime() + ms))
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 8. 패키지 조립
   * ────────────────────────────────────────────────────────── */
  var PACK = {
    meta: {
      id: "sseuktik-ux-packs",
      version: "1.0.0",
      title: "슥틱(SSEUKTIK) r75~r79 UX·콘텐츠 데이터 팩",
      targetRelease: "r75~r79",
      createdAt: "2027-01-01",
      timezone: "Asia/Seoul",
      locale: "ko-KR",
      sourceFile: "sseuk-app/ux-packs.js",
      specFile: "sseuk-app/R75_R79_PACK_SPEC.md",
      counts: {
        quickChips: QUICK_CHIPS.length,
        quickChipTopics: Object.keys(QUICK_CHIPS_BY_CAT).length,
        moodChips: MOOD_CHIPS.length,
        matchCopyTiers: MATCH_TIERS.length,
        matchCopyVariants: MATCH_TIERS.reduce(function (n, t) { return n + t.variants.length; }, 0),
        seasonBanners: SEASON_BANNERS.length,
        mbtiAxes: MBTI_AXES.length,
        mbtiSeedPrompts: allMbtiPrompts().length,
        mbtiCompareTemplates: MBTI_COMPARE.TF.length + MBTI_COMPARE.JP.length + MBTI_COMPARE.tie.length + MBTI_COMPARE.waiting.length,
        wrappedTitleTiers: WRAPPED_TITLE_TIERS.length,
        dailyDebate: DAILY_DEBATE_QUEUE.length
      },
      conventions: {
        uiEmoji: 0,
        iconPolicy: "아이콘은 index.html ICONS 이름만 사용(art-data.js 55종). UI 이모지 0건.",
        newLocalStorageKeys: 0,
        newLocalStorageNote: "MBTI 선택·필터 등 새 상태는 기존 meta(sseuk3_meta) 하위 필드로만 둔다(예: meta.mbti = { tf:\"T\"|\"F\"|null, jp:\"J\"|\"P\"|null }).",
        categoryKeys: ["소비", "연애", "직장", "인간관계", "일상"],
        appCategoryMap: { "연애": "카톡/연애", "소비": "소비", "직장": "직장", "인간관계": "인간관계", "일상": "일상" },
        quickChipCharRange: [20, 40],
        placeholders: {
          matchCopy: ["{score}", "{link}"],
          seasonBanners: ["{year}", "{month}", "{day}"],
          mbtiStats: ["{aCode}", "{bCode}", "{aCount}", "{bCount}", "{aPct}", "{bPct}", "{total}", "{gap}", "{winner}", "{loser}", "{winPct}", "{losePct}", "{winnerName}", "{loserName}", "{need}"],
          wrappedTemplates: ["{title}", "{agreePct}", "{yesPct}", "{noPct}", "{votes}", "{topCat}", "{topCatPct}", "{minorityQuestion}", "{minorityPct}", "{bestCombo}", "{need}"]
        }
      }
    },

    quickChips: QUICK_CHIPS,
    quickChipsByCat: QUICK_CHIPS_BY_CAT,
    quickChipsFor: quickChipsFor,

    moodChips: MOOD_CHIPS,
    moodChipsForText: moodChipsForText,

    matchCopy: {
      tiers: MATCH_TIERS,
      variantsTotal: 12,
      pick: pickMatchCopy,
      pickBySeed: pickMatchCopy
    },

    seasonBanners: {
      items: SEASON_BANNERS,
      fallback: SEASON_FALLBACK,
      seollalDates: SEOLLAL_DATES,
      pick: pickSeasonBanner,
      format: formatSeasonBanner
    },

    mbtiStats: {
      optIn: MBTI_OPT_IN,
      axes: MBTI_AXES,
      seedPrompts: MBTI_SEED_PROMPTS,
      allPrompts: allMbtiPrompts,
      compareTemplates: MBTI_COMPARE,
      minVotes: MBTI_MIN_VOTES,
      formatCompare: formatCompare
    },

    wrappedTemplates: {
      titleTiers: WRAPPED_TITLE_TIERS,
      pickTitle: pickWrappedTitle,
      wrapped100: WRAPPED_100,
      weekly: WEEKLY_REPORT
    },

    dailyDebate: {
      queue: DAILY_DEBATE_QUEUE,
      cycleDays: DEBATE_CYCLE_DAYS,
      indexForDate: debateIndexForDate,
      forDate: debateForDate,
      countdown: kstMidnightCountdown,
      kstDateKey: kstDateKey,
      kstParts: kstParts
    },

    // 공용 헬퍼
    fillTemplate: fillTemplate,
    kstParts: kstParts,
    kstDateKey: kstDateKey
  };

  return deepFreeze(PACK);
});
