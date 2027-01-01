/*!
 * 슥틱(SSEUKTIK) — 품질·바이럴 로컬 헬퍼 (quality-helpers.js) v1.0.0
 * ============================================================
 * 외부 요청 0 · 외부 의존 0 · 0원 로컬 규칙만으로 동작하는 클래식 스크립트.
 * 브라우저에서는 window.SSEUK_QUALITY, Node 에서는 module.exports 로 노출된다.
 *
 * 담긴 것 (5종):
 *   1. normalizeQuestionText(raw)        질문 도배(연속 공백·빈 줄·10줄) 정리 → { changed, cleaned, reason, lines }
 *   2. suggestPunchyLabels(q, yes, no)   밋밋한 기본 라벨(예/아니오 …) → 질문 키워드 맞춤 양자택일 쌍 1~2세트
 *   3. formatShareText({ question, url, yesPct, mode })  2줄 컷 공유 문구 · 47~53% 초박빙 · 궁합(match)
 *   4. buildBugReportMailto({ version, lastError, email })  버그 제보 mailto 링크 + 복사 텍스트
 *   5. checkWeeklyReportNotice(kstDate, lastSeenKey)  KST 일요일 18:00 이후 주간 성향 리포트 알림 판정
 *
 * 규칙: UI 이모지 0 · 외부 링크/요청 0 · 새 localStorage 키 0(호출부가 기존 meta 하위에만 저장).
 *
 * 사용 예 (브라우저, index.html 메인 스크립트보다 먼저 로드):
 *   <script src="quality-helpers.js"></script>
 *   var n   = SSEUK_QUALITY.normalizeQuestionText(rawInput);
 *   var lbl = SSEUK_QUALITY.suggestPunchyLabels(n.cleaned, yesInput.value, noInput.value);
 *   var txt = SSEUK_QUALITY.formatShareText({ question: n.cleaned, url: link, yesPct: 51 });
 *   var bug = SSEUK_QUALITY.buildBugReportMailto({ version: "r74.5", lastError: lastErr });
 *   var wk  = SSEUK_QUALITY.checkWeeklyReportNotice(new Date(), meta.ux && meta.ux.weeklySeen);
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_QUALITY = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ──────────────────────────────────────────────────────────
   * 0. 공통 상수 · 헬퍼
   * ────────────────────────────────────────────────────────── */
  var KST_MS = 9 * 60 * 60 * 1000;
  var MAX_QUESTION_LINES = 3;                       // 질문은 최대 3줄까지만 허용
  var DEFAULT_SHARE_URL = "https://sseuktik.2sellia.workers.dev/";
  var BUG_REPORT_EMAIL = "2sellia@naver.com";
  var WEEKLY_REPORT_TITLE = "이번 주 내 성향 리포트 도착!";
  var WEEKLY_HOUR_KST = 18;                         // KST 일요일 18:00 이후 노출
  var CLOSE_RACE_MIN = 47;                          // 47~53% = 초박빙 구간
  var CLOSE_RACE_MAX = 53;
  var EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function isObj(v) {
    return v !== null && typeof v === "object";
  }

  // 브라우저 전역 안전 읽기 (Node·샌드박스에서도 throw 0)
  function readGlobal(name) {
    try {
      if (typeof window !== "undefined" && window && window[name] !== undefined) return window[name];
      if (typeof globalThis !== "undefined" && globalThis && globalThis[name] !== undefined) return globalThis[name];
    } catch (_) { /* 무시 */ }
    return undefined;
  }

  function toFiniteNumber(v, dflt) {
    if (v === null || v === undefined || v === "") return dflt;
    var n = Number(v);
    return isFinite(n) ? n : dflt;
  }

  // 제어문자·줄바꿈 제거 후 한 줄로 + 길이 제한
  function singleLine(v, maxLen) {
    var s = String(v === null || v === undefined ? "" : v)
      .replace(/[\u0000-\u001F\u007F]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (maxLen && s.length > maxLen) {
      s = s.slice(0, Math.max(1, maxLen - 1)).replace(/\s+$/, "") + "…";
    }
    return s;
  }

  function deepFreeze(obj) {
    if (!obj || typeof obj !== "object") return obj;
    try {
      Object.freeze(obj);
      Object.keys(obj).forEach(function (k) { deepFreeze(obj[k]); });
    } catch (_) { /* 무시 */ }
    return obj;
  }

  /* ──────────────────────────────────────────────────────────
   * 1. normalizeQuestionText(raw)
   *    - CRLF/CR → LF · 보이지 않는 문자 제거 · 연속 스페이스/탭 → 1칸
   *    - 빈 줄/연속 3개+ \n → 줄바꿈 최대 1회 · 전체 3줄 이하로 안전 제한(초과분은 3번째 줄에 공백으로 합침)
   *    - 앞뒤 공백 trim · 원본 문자열은 건드리지 않음(불변)
   *    반환: { changed, cleaned, reason, lines }
   *      reason = 적용된 정리 토큰("+" 연결): newline | invisible | spaces | blank_lines | line_limit | trim
   *               변경이 없으면 "clean"
   * ────────────────────────────────────────────────────────── */
  function normalizeQuestionText(raw) {
    var original = raw === null || raw === undefined ? "" : String(raw);
    var s = original;

    // 0) 개행 통일 (CRLF · CR → LF)
    var hasCR = /\r/.test(s);
    if (hasCR) s = s.replace(/\r\n?/g, "\n");

    // 1) 보이지 않는 문자(ZWSP · ZWNJ · ZWJ · WJ · BOM) 제거
    var INVISIBLE_RE = /[\u200B-\u200D\u2060\uFEFF]/;
    var hasInvisible = INVISIBLE_RE.test(s);
    if (hasInvisible) s = s.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");

    // 2) 연속 스페이스 · 탭 · 전각/NBSP 공백 → 단일 스페이스
    var collapsed = s.replace(/[ \t\f\v\u00A0\u3000]+/g, " ");
    var hasSpaceRun = collapsed !== s;
    if (hasSpaceRun) s = collapsed;

    // 3) 빈 줄(연속 줄바꿈) 흔적 기록 후, 줄 단위 trim + 빈 줄 제거
    var hadEdgeSpace = /^\s|\s$/.test(s);
    var hadBlankLine = /\n *\n/.test(s) || /^ *\n|\n *$/.test(s);

    var rawLines = s.split("\n");
    var lines = [];
    for (var i = 0; i < rawLines.length; i++) {
      var ln = rawLines[i].trim();
      if (ln) lines.push(ln);
    }

    // 4) 전체 3줄 이하 안전 제한 — 초과분은 3번째 줄에 공백으로 이어 붙여 내용 손실 0
    var overflow = lines.length > MAX_QUESTION_LINES;
    if (overflow) {
      lines = lines.slice(0, MAX_QUESTION_LINES - 1)
        .concat([lines.slice(MAX_QUESTION_LINES - 1).join(" ")]);
    }

    var cleaned = lines.join("\n").trim();
    var changed = cleaned !== original;

    // 5) reason 토큰 (고정 순서)
    var flags = [];
    if (hasCR) flags.push("newline");
    if (hasInvisible) flags.push("invisible");
    if (hasSpaceRun) flags.push("spaces");
    if (hadBlankLine) flags.push("blank_lines");
    if (overflow) flags.push("line_limit");
    if (hadEdgeSpace) flags.push("trim");
    if (changed && !flags.length) flags.push("trim"); // 안전망(줄 끝 공백 등)

    return {
      changed: changed,
      cleaned: cleaned,
      reason: changed ? flags.join("+") : "clean",
      lines: cleaned ? cleaned.split("\n").length : 0
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 2. suggestPunchyLabels(questionText, yesLbl, noLbl)
   *    yesLbl/noLbl 이 밋밋한 기본값(예/아니오 · 찬성/반대 · YES/NO · 빈값 …)일 때
   *    질문 키워드에 맞는 찰진 양자택일 버튼 쌍 1~2세트를 0원 로컬 규칙으로 추천.
   *    두 라벨 모두 사용자가 직접 쓴 라벨이면 추천하지 않는다(suggestions: []).
   *    반환: { generic, category, matched, suggestions:[{yes,no}, …], reason }
   * ────────────────────────────────────────────────────────── */
  var BLAND_LABELS = [
    "", "예", "네", "응", "어", "네네", "예스", "yes", "y", "ok", "okay", "ㅇㅇ", "o", "1", "true", "긍정",
    "아니오", "아니요", "아뇨", "아니", "아니야", "노", "no", "n", "ㄴㄴ", "x", "0", "false", "부정",
    "찬성", "반대", "맞아", "맞음", "아님", "좋아", "싫어", "그래", "안돼", "한다", "안한다"
  ];

  // strong 키워드는 가중치를 더 줘서 카테고리 경합에서 이긴다 (예: "회사 동료랑 손절?" → 인간관계)
  // sets: [ [yes, no], … ] — 앞의 2세트를 추천한다.
  var LABEL_RULES = [
    {
      key: "소비",
      keywords: ["소비", "사기", "지름", "질러", "살까", "사야", "살지", "돈", "가격", "할인", "세일", "환불", "구매", "결제", "명품", "중고", "구독", "배달비", "커피", "가성비", "지갑", "충동", "비싸", "가격표", "쇼핑"],
      strong: ["지름", "질러", "살까", "명품", "환불", "구독", "충동"],
      sets: [["지른다", "참는다"], ["결제 각", "장바구니행"], ["플렉스", "알뜰"]]
    },
    {
      key: "연애",
      keywords: ["연애", "연락", "썸", "고백", "헤어", "이별", "데이트", "전남친", "전여친", "카톡", "답장", "읽씹", "썸남", "썸녀", "소개팅", "짝사랑", "재회", "밀당", "플러팅", "남친", "여친", "좋아하", "잠수", "선 넘", "질투", "커플"],
      strong: ["전남친", "전여친", "고백", "재회", "읽씹", "짝사랑", "소개팅", "썸남", "썸녀"],
      sets: [["먼저 연락", "기다린다"], ["고백 각", "썸 유지"], ["재회 OK", "이별 확정"]]
    },
    {
      key: "직장",
      keywords: ["직장", "퇴사", "회사", "상사", "야근", "월급", "연봉", "이직", "동료", "회식", "출근", "휴가", "알바", "부장", "팀장", "사장", "칼퇴", "재택", "면접", "인턴", "업무", "보고서", "회의", "승진"],
      strong: ["퇴사", "이직", "야근", "칼퇴", "월급", "연봉", "상사", "회식", "면접"],
      sets: [["퇴사각", "버틴다"], ["이직 간다", "남는다"], ["야근 간다", "칼퇴"]]
    },
    {
      key: "음식",
      keywords: ["음식", "야식", "먹", "배고", "치킨", "피자", "라면", "떡볶이", "다이어트", "식단", "배달", "간식", "술", "포차", "디저트", "아침", "점심", "저녁", "밥", "카페", "커피", "치즈", "고기", "국물", "야식"],
      strong: ["야식", "다이어트", "떡볶이", "치킨", "배달"],
      sets: [["먹는다", "참는다"], ["야식 간다", "칼로리 아웃"], ["배달 각", "집밥"]]
    },
    {
      key: "인간관계",
      keywords: ["친구", "의리", "손절", "약속", "거짓말", "비밀", "모임", "단톡", "커뮤니티", "사람", "인연", "부탁", "거절", "참견", "소문", "뒤담", "어장", "눈치", "선 넘", "절교", "화해", "사과", "의심"],
      strong: ["손절", "의리", "거짓말", "뒤담", "어장", "절교", "비밀", "소문"],
      sets: [["손절각", "한 번 더"], ["선 넘었어", "이해해"], ["거절한다", "들어준다"]]
    }
  ];

  var FALLBACK_RULE = {
    key: "일상",
    keywords: [],
    strong: [],
    sets: [["콜", "패스"], ["간다", "아웃"]]
  };

  function isBlandLabel(v) {
    var s = String(v === null || v === undefined ? "" : v)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[.!?~]+$/, "");
    if (!s) return true;
    return BLAND_LABELS.indexOf(s) !== -1;
  }

  function pickLabelRule(questionText) {
    var q = String(questionText === null || questionText === undefined ? "" : questionText).toLowerCase();
    if (!q) return { rule: FALLBACK_RULE, matched: [] };

    var best = null;
    var bestScore = 0;
    var bestMatched = [];
    for (var r = 0; r < LABEL_RULES.length; r++) {
      var rule = LABEL_RULES[r];
      var score = 0;
      var matched = [];
      for (var i = 0; i < rule.keywords.length; i++) {
        var kw = rule.keywords[i];
        if (q.indexOf(kw) !== -1) {
          if (matched.indexOf(kw) === -1) matched.push(kw);
          score += kw.length + (rule.strong.indexOf(kw) !== -1 ? 4 : 0);
        }
      }
      if (score > bestScore) { bestScore = score; best = rule; bestMatched = matched; }
    }
    if (!best) return { rule: FALLBACK_RULE, matched: [] };
    return { rule: best, matched: bestMatched.slice(0, 3) };
  }

  function suggestPunchyLabels(questionText, yesLbl, noLbl) {
    var generic = isBlandLabel(yesLbl) || isBlandLabel(noLbl);
    var picked = pickLabelRule(questionText);
    var rule = picked.rule;

    var suggestions = [];
    if (generic) {
      for (var i = 0; i < rule.sets.length && i < 2; i++) {
        suggestions.push({ yes: rule.sets[i][0], no: rule.sets[i][1] });
      }
    }

    return {
      generic: generic,
      category: rule.key,
      matched: picked.matched,
      suggestions: suggestions,
      reason: !generic ? "custom-labels" : (rule === FALLBACK_RULE ? "fallback" : "keyword")
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 3. formatShareText({ question, url, yesPct, mode })
   *    - 기본: "이거 나만 이렇게 생각해?\n[url]" (2줄 컷 · 민망함 0)
   *    - yesPct 47~53%(반올림 기준) 초박빙: "지금 51:49 초박빙! 당신 한 표로 뒤집혀요\n[url]"
   *    - mode === "match": "우리 몇 % 맞는지 5장만 쓱!\n[url]" (초박빙보다 우선)
   *    - question 은 받기만 하고 문구에 넣지 않는다(간결·민망함 0 원칙)
   * ────────────────────────────────────────────────────────── */
  function formatShareText(opts) {
    if (!isObj(opts)) opts = {};

    var url = singleLine(opts.url, 500);
    if (!url) url = DEFAULT_SHARE_URL;

    var mode = String(opts.mode === null || opts.mode === undefined ? "" : opts.mode).trim().toLowerCase();
    if (mode === "match") {
      return "우리 몇 % 맞는지 5장만 쓱!\n" + url;
    }

    var raw = opts.yesPct;
    if (raw !== null && raw !== undefined && raw !== "") {
      var n = Number(raw);
      if (isFinite(n)) {
        var y = Math.max(0, Math.min(100, Math.round(n)));
        if (y >= CLOSE_RACE_MIN && y <= CLOSE_RACE_MAX) {
          return "지금 " + y + ":" + (100 - y) + " 초박빙! 당신 한 표로 뒤집혀요\n" + url;
        }
      }
    }

    return "이거 나만 이렇게 생각해?\n" + url;
  }

  /* ──────────────────────────────────────────────────────────
   * 4. buildBugReportMailto({ version, lastError, email, env, now })
   *    기기 화면 크기(innerWidth×innerHeight) · devicePixelRatio · UA 요약 ·
   *    앱 버전 · 마지막 JS 오류 1줄을 담은 mailto: 링크 + 복사용 텍스트.
   *    env 로 테스트용 주입 가능: { w, h, dpr, ua, href }
   *    반환: { to, subject, body, copyText, mailto }
   * ────────────────────────────────────────────────────────── */
  function summarizeUA(ua) {
    var s = String(ua === null || ua === undefined ? "" : ua);
    if (!s) return "기기 정보 없음";

    var os = "기타 OS";
    var m;
    if ((m = /Android\s+([\d.]+)/i.exec(s))) os = "Android " + m[1];
    else if ((m = /(?:iPhone|CPU) OS\s+([\d_]+)/i.exec(s)) || (m = /iPhone OS\s+([\d_]+)/i.exec(s))) os = "iOS " + m[1].replace(/_/g, ".");
    else if (/iPad/i.test(s)) os = "iPadOS";
    else if (/Windows NT/i.test(s)) os = "Windows";
    else if (/Mac OS X/i.test(s)) os = "macOS";
    else if (/CrOS/i.test(s)) os = "ChromeOS";
    else if (/Linux/i.test(s)) os = "Linux";

    var browser = "기타 브라우저";
    if ((m = /Whale\/([\d]+)/i.exec(s))) browser = "Whale " + m[1];
    else if ((m = /SamsungBrowser\/([\d]+)/i.exec(s))) browser = "Samsung Internet " + m[1];
    else if (/KAKAOTALK/i.test(s)) browser = "카카오톡 인앱";
    else if ((m = /Edg(?:A|iOS)?\/([\d]+)/i.exec(s))) browser = "Edge " + m[1];
    else if ((m = /OPR\/([\d]+)/i.exec(s))) browser = "Opera " + m[1];
    else if ((m = /Firefox\/([\d]+)/i.exec(s))) browser = "Firefox " + m[1];
    else if ((m = /Chrome\/([\d]+)/i.exec(s))) browser = "Chrome " + m[1];
    else if ((m = /Version\/([\d]+).*Safari/i.exec(s))) browser = "Safari " + m[1];
    else if (/Safari/i.test(s)) browser = "Safari";

    var form = /Mobile|Android|iPhone|iPad/i.test(s) ? "모바일" : "데스크톱";
    return os + " · " + browser + " · " + form;
  }

  function pageForReport(href) {
    var s = singleLine(href, 500);
    if (!s) return "알 수 없음";
    try {
      var u = new URL(s);
      // 공유 페이로드(?q= · ?match=)는 개인정보·길이 문제로 빼고 경로만 남긴다
      return singleLine(u.origin + u.pathname, 140);
    } catch (_) {
      return singleLine(s.split(/[?#]/)[0], 140) || "알 수 없음";
    }
  }

  function formatKstDateTime(date) {
    var t = new Date(date.getTime() + KST_MS);
    return t.getUTCFullYear() + "-" + pad2(t.getUTCMonth() + 1) + "-" + pad2(t.getUTCDate()) +
      " " + pad2(t.getUTCHours()) + ":" + pad2(t.getUTCMinutes());
  }

  function buildBugReportMailto(opts) {
    if (!isObj(opts)) opts = {};
    var env = isObj(opts.env) ? opts.env : {};

    var email = String(opts.email === null || opts.email === undefined ? "" : opts.email).trim();
    if (!EMAIL_RE.test(email)) email = BUG_REPORT_EMAIL;

    var version = singleLine(opts.version, 24) || "unknown";
    var lastError = singleLine(opts.lastError, 240);

    // 화면 크기 · DPR · UA · 주소 (env 주입 > 브라우저 전역)
    var winW = toFiniteNumber(env.w !== undefined ? env.w : readGlobal("innerWidth"), 0);
    var winH = toFiniteNumber(env.h !== undefined ? env.h : readGlobal("innerHeight"), 0);
    if (!winW || !winH) {
      var scr = readGlobal("screen");
      if (!winW) winW = toFiniteNumber(scr && scr.width, 0);
      if (!winH) winH = toFiniteNumber(scr && scr.height, 0);
    }
    var dpr = toFiniteNumber(env.dpr !== undefined ? env.dpr : readGlobal("devicePixelRatio"), 1);
    if (!(dpr > 0)) dpr = 1;
    var dprText = String(Math.round(dpr * 100) / 100);

    var nav = readGlobal("navigator");
    var uaRaw = env.ua !== undefined ? String(env.ua) : String((nav && nav.userAgent) || "");
    var uaSummary = summarizeUA(uaRaw);
    var uaShort = singleLine(uaRaw, 180) || "알 수 없음";

    var loc = readGlobal("location");
    var href = env.href !== undefined ? String(env.href) : String((loc && loc.href) || "");
    var page = pageForReport(href);

    var now = opts.now !== undefined && opts.now !== null ? new Date(opts.now) : new Date();
    if (isNaN(now.getTime())) now = new Date();
    var when = formatKstDateTime(now);

    var body = [
      "[슥틱 버그 제보]",
      "",
      "앱 버전: " + version,
      "발생 시각: " + when + " KST",
      "화면: " + (winW ? Math.round(winW) : "?") + "×" + (winH ? Math.round(winH) : "?") + " · DPR " + dprText,
      "기기: " + uaSummary,
      "UA: " + uaShort,
      "페이지: " + page,
      "마지막 오류: " + (lastError || "없음"),
      "",
      "무슨 일이 있었는지 아래에 적어 주세요:",
      ""
    ].join("\n");

    var subject = singleLine("[슥틱 버그 제보] " + version + (lastError ? " · " + lastError : ""), 90);
    var mailto = "mailto:" + email +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body.replace(/\n/g, "\r\n"));

    return {
      to: email,
      subject: subject,
      body: body,
      copyText: body,
      mailto: mailto
    };
  }

  /* ──────────────────────────────────────────────────────────
   * 5. checkWeeklyReportNotice(kstDate, lastSeenKey)
   *    - KST 일요일 18:00 이후 + 이번 주 미열람이면 show:true
   *    - kstDate: Date · epoch(ms) · "YYYY-MM-DD HH:mm"(KST 벽시계) · 시간대 포함 ISO · null(현재)
   *    - weekKey: ISO 주차 "YYYY-Www" (월요일 시작 · KST 기준)
   *    반환: { show, title, weekKey, reason }
   *      reason: ready | before-18 | not-sunday | already-seen | invalid-date
   * ────────────────────────────────────────────────────────── */
  function kstFields(input) {
    if (input === null || input === undefined) input = new Date();

    if (input instanceof Date) {
      var dms = input.getTime();
      return isNaN(dms) ? null : fieldsFromEpoch(dms);
    }
    if (typeof input === "number") {
      return isFinite(input) ? fieldsFromEpoch(input) : null;
    }

    var s = String(input).trim();
    if (!s) return null;

    // 시간대가 없는 "YYYY-MM-DD[ HH:mm[:ss]]" 는 KST 벽시계로 해석
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m) {
      return buildFields(+m[1], +m[2], +m[3], m[4] !== undefined ? +m[4] : 0, m[5] !== undefined ? +m[5] : 0);
    }

    var d = new Date(s); // "…Z" · "+09:00" 등 시간대 포함 ISO
    if (isNaN(d.getTime())) return null;
    return fieldsFromEpoch(d.getTime());
  }

  function fieldsFromEpoch(ms) {
    var t = new Date(ms + KST_MS);
    return buildFields(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
  }

  function buildFields(y, mo, da, h, mi) {
    if (mo < 1 || mo > 12 || da < 1 || da > 31 || h < 0 || h > 23 || mi < 0 || mi > 59) return null;
    var d = new Date(Date.UTC(y, mo - 1, da));
    if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null; // 2월 30일 등
    return { y: y, m: mo, d: da, hour: h, minute: mi, dow: d.getUTCDay() };
  }

  function isoWeekKey(y, mo, da) {
    // ISO 8601 주차: 그 주의 목요일이 속한 해의 주 번호 (월요일 시작)
    var d = new Date(Date.UTC(y, mo - 1, da));
    var dow = d.getUTCDay() || 7; // 월=1 … 일=7
    d.setUTCDate(d.getUTCDate() + 4 - dow);
    var isoYear = d.getUTCFullYear();
    var yearStart = new Date(Date.UTC(isoYear, 0, 1));
    var week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return isoYear + "-W" + pad2(week);
  }

  function checkWeeklyReportNotice(kstDate, lastSeenKey) {
    var f = kstFields(kstDate);
    if (!f) {
      return { show: false, title: WEEKLY_REPORT_TITLE, weekKey: "", reason: "invalid-date" };
    }
    var weekKey = isoWeekKey(f.y, f.m, f.d);
    var seen = lastSeenKey !== null && lastSeenKey !== undefined && String(lastSeenKey) === weekKey;

    if (seen) return { show: false, title: WEEKLY_REPORT_TITLE, weekKey: weekKey, reason: "already-seen" };
    if (f.dow !== 0) return { show: false, title: WEEKLY_REPORT_TITLE, weekKey: weekKey, reason: "not-sunday" };
    if (f.hour * 60 + f.minute < WEEKLY_HOUR_KST * 60) {
      return { show: false, title: WEEKLY_REPORT_TITLE, weekKey: weekKey, reason: "before-18" };
    }
    return { show: true, title: WEEKLY_REPORT_TITLE, weekKey: weekKey, reason: "ready" };
  }

  /* ──────────────────────────────────────────────────────────
   * 공개 API
   * ────────────────────────────────────────────────────────── */
  var API = {
    version: VERSION,
    normalizeQuestionText: normalizeQuestionText,
    suggestPunchyLabels: suggestPunchyLabels,
    formatShareText: formatShareText,
    buildBugReportMailto: buildBugReportMailto,
    checkWeeklyReportNotice: checkWeeklyReportNotice,

    // 상수 (호출부·테스트용)
    constants: {
      MAX_QUESTION_LINES: MAX_QUESTION_LINES,
      DEFAULT_SHARE_URL: DEFAULT_SHARE_URL,
      BUG_REPORT_EMAIL: BUG_REPORT_EMAIL,
      WEEKLY_REPORT_TITLE: WEEKLY_REPORT_TITLE,
      WEEKLY_HOUR_KST: WEEKLY_HOUR_KST,
      CLOSE_RACE_MIN: CLOSE_RACE_MIN,
      CLOSE_RACE_MAX: CLOSE_RACE_MAX
    },

    // 내부 헬퍼 노출 (테스트·재사용용)
    helpers: {
      isBlandLabel: isBlandLabel,
      summarizeUA: summarizeUA,
      isoWeekKey: isoWeekKey,
      singleLine: singleLine
    }
  };

  return deepFreeze(API);
});
