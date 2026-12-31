/*!
 * 슥틱(SSEUKTIK) — 콘텐츠 필터 v1 (content-filter.js)
 * ============================================================
 * 독립 유틸 · 외부 의존성 0 · 브라우저(전역 SseukContentFilter) / Node(module.exports) 겸용
 *
 * 목적: 질문·댓글·닉네임 등 자유 입력 텍스트에서
 *   1) 초성 욕설 (ㅅㅂ · ㅂㅅ · ㅈㄹ · ㄱㅅㄲ · ㄲㅈ · ㅈㄴ · ㅁㅊㄴ)
 *   2) 변형 우회 욕설 (시1발 · 시.발 · 시 발 · s i b a l · f*ck …) — 정규화 후 검사
 *   3) 홍보 URL · 오픈채팅 · 텔레그램 · 전화번호 · 카톡 ID · 이메일 도배
 *   4) 기존 앱(index.html) BANNED 목록과 같은 선거·개인정보 금지어
 * 를 한 번에 판정한다. 서버 보강 함수(public.sseuk_check_text)와 같은 규칙 id·반환 코드를 쓴다.
 *
 * 사용 예 (브라우저):
 *   <script src="content-filter.js"></script>
 *   var r = SseukContentFilter.checkText("시1발 뭐야");
 *   // r = { ok:false, code:"BANNED_WORD", codes:["BANNED_WORD"], hits:[{id:"profanity.sibal",...}], ... }
 *   if (!r.ok) toast(SseukContentFilter.messages[r.code]);
 *
 * 반환 코드
 *   OK          통과
 *   BANNED_WORD 욕설·성적·선거·개인정보 (기존 서버 예외 코드 BANNED_WORD 와 동일)
 *   PROMO_SPAM  홍보·연락처·오픈채팅 도배
 *
 * 옵션 (두 번째 인자)
 *   { politics: false }  → 선거 관련 6개 금지어(기존 BANNED) 검사를 끈다.
 *   { spam: false }      → 홍보·연락처 검사를 끈다.
 *
 * 화이트리스트(오탐 방지) — 정상 단어가 금지 패턴 안에 들어 있어도 통과:
 *   시발점 · 시발역 · 시발지 · 시발택시 · 신발 · 신발끈 · 수박 · 수박화채 · 18번 · 18살 · 18세 …
 *   + '시 발'처럼 단어 경계를 넘는 경우(예: "다시 발표")는 단어 시작 경계 검사로 거른다.
 *
 * 주의: 이 파일은 새 파일 전용 작업으로 추가된 독립 모듈이다. index.html 은 아직 이 파일을 로드하지 않는다.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) module.exports = factory();
  else root.SseukContentFilter = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = 'cf1';

  /* ──────────────────────────────────────────────────────────
   * 0. 상수 · 정규화
   * ────────────────────────────────────────────────────────── */
  var RE_INVISIBLE = /[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
  var RE_CONTROL = /[\u0000-\u001F\u007F]/g;
  var RE_SPACE = /\s+/g;
  var RE_KEEP = /[a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/;
  var RE_LATIN = /[a-z]/;
  var RE_DIGIT = /\d/;
  // U+1100~U+1112(초성) → 호환 자모(U+3131~) 대응표
  var CHOSEONG_COMPAT = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

  // 글자 사이 우회 문자(공백·기호·구분자) 0~3개. SEP1 은 '1'까지 허용(시1발·씨1발).
  var SEP = "[\\s._\\-*·^~!|'\"+,]{0,3}";
  var SEP1 = "[\\s._\\-*·^~!|'\"+,1]{0,3}";
  // 욕설 앞에 붙는 흔한 강조/감탄 접두 (아니시발·진짜시발·개지랄·존나 …)
  var PFX = '(?:아니|진짜|아|야|어|이|그|니|개|쌍|또|좀|제발)?';

  function normalize(input) {
    var s = input == null ? '' : String(input);
    if (typeof s.normalize === 'function') {
      try { s = s.normalize('NFKC'); } catch (e) {}
    }
    // NFKC 가 호환 자모(ㅅ·ㅂ·ㅆ…)를 조합용 자모(ᄉ·ᄇ·ᄊ…)로 바꾸므로 호환 자모로 되돌린다.
    // (그래야 ㅅㅂ · ㅂㅅ 같은 초성 패턴을 잡을 수 있다)
    s = s.replace(/[\u1100-\u1112]/g, function (c) {
      return CHOSEONG_COMPAT.charAt(c.charCodeAt(0) - 0x1100);
    });
    s = s.replace(/[\u1161-\u1175]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) + 0x1EEE);
    });
    s = s.replace(RE_INVISIBLE, '').replace(RE_CONTROL, ' ');
    s = s.toLowerCase();
    s = s.replace(RE_SPACE, ' ').replace(/^ | $/g, '');
    return s;
  }

  /* ──────────────────────────────────────────────────────────
   * 1. 화이트리스트 (compact 기준 부분 문자열)
   *    매치가 이 단어 안에 완전히 들어가면 오탐으로 보고 버린다.
   * ────────────────────────────────────────────────────────── */
  var WHITELIST = [
    // 始發(출발) 계열 정상 단어
    '시발점', '시발역', '시발지', '시발택시', '시발지점',
    // 시/ㅅㅂ 로 오인하기 쉬운 정상 단어
    '신발', '신발끈', '신발장', '신발가게', '신발끈',
    '수박', '수박화채', '수박바', '수박씨',
    // 숫자 18(십팔) 오인 방지 — 수량·나이·날짜·번호
    '18번', '18살', '18세', '18년', '18월', '18일', '18시', '18분', '18초',
    '18개', '18회', '18호', '18층', '18명', '18위', '18대', '18기', '18쪽',
    '18줄', '18칸', '18도', '18%', '18cm', '18km', '18kg', '18ml', '18배',
    '18만', '18천', '18억', '18조', '18째', '18강', '18종', '18차'
  ];

  /* ──────────────────────────────────────────────────────────
   * 2. 규칙 정의
   *    cat  : PROFANITY · SEXUAL · POLICY · PII · SPAM
   *    code : BANNED_WORD (앞 4종) · PROMO_SPAM (SPAM)
   *    bl   : 왼쪽 경계 검사 — 'ko'(한글·영문·숫자·자모가 아니어야 함) · 'latin'(영소문자 아님)
   *    br   : 오른쪽 영문 경계 검사
   *    wl   : 화이트리스트 커버리지 검사
   *    guard: 추가 문맥 검사 (true 반환 = 실제 위반으로 인정)
   * ────────────────────────────────────────────────────────── */
  var CLEAN_RULES = [
    // ── 욕설: 시발/씨발 계열 ──────────────────────────────────
    {
      id: 'profanity.sibal', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '(?:씨|시|ㅅ|ㅆ)' + SEP1 + '(?:발|팔|빨|펄|불|뽈|바알|바라|바꺼|부랄|부럴)', 'g'),
      bl: 'ko', wl: true, guard: guardSpacedNormal
    },
    // ── 욕설: 지랄 ────────────────────────────────────────────
    {
      id: 'profanity.jiral', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '지' + SEP + '(?:랄|럴)', 'g'),
      bl: 'ko'
    },
    // ── 욕설: 병신 ────────────────────────────────────────────
    {
      id: 'profanity.byeongsin', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '(?:병|븅|빙)' + SEP + '(?:신|싄|씬)', 'g'),
      bl: 'ko', guard: guardSpacedNormal
    },
    // ── 욕설: 개새끼 계열 ─────────────────────────────────────
    {
      id: 'profanity.gaesaekki', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '개(?:새끼|새기|새키|새꺄|샛기|색끼|색기|색히|세끼|쉐끼|쉐기|쉑|쉐이|ㅅㄲ)', 'g'),
      bl: 'ko'
    },
    // ── 욕설: 개년·개놈 등 (숫자 뒤 '5개년' 오탐은 bl:ko 로 차단) ──
    {
      id: 'profanity.gaenyeom', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '(?:개(?:년|놈|죽|좆)|쌍(?:년|놈))', 'g'),
      bl: 'ko', guard: guardGaenyeom
    },
    // ── 욕설: 좆 ──────────────────────────────────────────────
    {
      id: 'profanity.jot', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '[좆좃]', 'g'),
      bl: 'ko'
    },
    // ── 욕설: 존나 ────────────────────────────────────────────
    {
      id: 'profanity.jonna', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '존' + SEP + '나', 'g'),
      bl: 'ko', guard: guardSpacedNormal
    },
    // ── 욕설: 미친놈·미친년 ───────────────────────────────────
    {
      id: 'profanity.michin', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('미친' + SEP + '(?:놈|년|새끼|샛기)', 'g'),
      bl: 'ko'
    },
    // ── 욕설: 꺼져 (전등이 꺼져 있어 같은 정상 문장은 guard 로 허용) ──
    {
      id: 'profanity.kkeojyeo', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '꺼져', 'g'),
      bl: 'ko', guard: guardKkeojyeo
    },
    // ── 욕설: 닥쳐 (파도가 닥쳐오는 같은 정상 문장은 guard 로 허용) ──
    {
      id: 'profanity.dakchyeo', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(PFX + '닥쳐', 'g'),
      bl: 'ko', guard: guardDakchyeo
    },
    // ── 욕설: 창녀·매춘 ───────────────────────────────────────
    {
      id: 'profanity.changnyeo', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: /(?:창녀|걸레년|매춘)/g,
      bl: 'ko'
    },
    // ── 욕설: 십팔·18 (숫자 경계·수량 단위·화이트리스트로 오탐 차단) ──
    {
      id: 'profanity.shipal18', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: /(?:십팔|18)/g,
      wl: true, guard: guard18
    },
    // ── 성적 표현 ─────────────────────────────────────────────
    {
      id: 'sexual', cat: 'SEXUAL', code: 'BANNED_WORD',
      re: new RegExp('(?:섹' + SEP + '스|섹쓰|야동|야사|포르노|음란|딸딸이|자위행위)', 'g')
    },
    // ── 변형 우회 영문 욕설: sibal 계열 ───────────────────────
    {
      id: 'profanity.latin_sibal', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('s(?:' + SEP + '[sh])?' + SEP + '(?:i|1|!|l)' + SEP + '(?:b|p|v)' + SEP + '(?:a|e)' + SEP + '(?:l|r)', 'g'),
      bl: 'latin', br: true
    },
    // ── 변형 우회 영문 욕설: fuck ─────────────────────────────
    {
      id: 'profanity.latin_fuck', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('f+' + SEP + 'u+' + SEP + 'c+' + SEP + 'k+(?:ing|er|ed|ers|s)?', 'g'),
      br: true
    },
    {
      id: 'profanity.latin_fuck_short', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('(?:f' + SEP + 'c' + SEP + 'k+|phuck|fuk|fuq)', 'g'),
      bl: 'latin', br: true
    },
    // ── 변형 우회 영문 욕설: bitch / asshole / bastard / shit 등 ──
    {
      id: 'profanity.latin_slang', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp(
        '(?:' +
          'b' + SEP + '(?:i|1)' + SEP + 't' + SEP + 'c' + SEP + 'h(?:es|y|ing|s)?' +
          '|a' + SEP + 's' + SEP + 's' + SEP + 'h' + SEP + 'o' + SEP + 'l' + SEP + 'e(?:s)?' +
          '|b' + SEP + 'a' + SEP + 's' + SEP + 't' + SEP + 'a' + SEP + 'r' + SEP + 'd' +
          '|s' + SEP + 'h' + SEP + '(?:i|1)' + SEP + 't(?:ty|ting|ted|s)?' +
          '|c' + SEP + 'u' + SEP + 'n' + SEP + 't' +
          '|d' + SEP + '(?:i|1)' + SEP + 'c' + SEP + 'k(?:s|head|wad)?' +
          '|s' + SEP + 'l' + SEP + 'u' + SEP + 't' +
          '|w' + SEP + 'h' + SEP + 'o' + SEP + 'r' + SEP + 'e' +
          '|n' + SEP + '(?:i|1)' + SEP + 'g' + SEP + 'g' + SEP + '(?:er|a)' +
        ')', 'g'),
      bl: 'latin', br: true
    },
    // ── 변형 우회 영문 욕설: byungsin / jiral ─────────────────
    {
      id: 'profanity.latin_byeongsin', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('(?:byung|byeong)' + SEP + 'sin', 'g'),
      bl: 'latin', br: true
    },
    {
      id: 'profanity.latin_jiral', cat: 'PROFANITY', code: 'BANNED_WORD',
      re: new RegExp('(?:ji|zi)' + SEP + 'ral', 'g'),
      bl: 'latin', br: true
    }
  ];

  // 초성(자모) 욕설 — 공백·기호를 모두 제거한 compact 문자열에서 검사
  var COMPACT_RULES = [
    { id: 'profanity.jamo_sibal', cat: 'PROFANITY', code: 'BANNED_WORD', re: /[ㅅㅆ]ㅂ/g },
    { id: 'profanity.jamo_byeongsin', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㅂㅅ/g },
    { id: 'profanity.jamo_jiral', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㅈㄹ/g },
    { id: 'profanity.jamo_gaesaekki', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㄱㅅㄲ/g },
    { id: 'profanity.jamo_kkeojyeo', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㄲㅈ/g },
    { id: 'profanity.jamo_jonna', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㅈㄴ/g },
    { id: 'profanity.jamo_michin', cat: 'PROFANITY', code: 'BANNED_WORD', re: /ㅁㅊㄴ/g }
  ];

  // 기존 앱(index.html BANNED)과 동일한 선거·개인정보 금지어
  var POLICY_RE = /(?:대통령|국회의원|투표율|지지율|후보|당선)/g;
  var PII_RE = /(?:주민번호|주민등록번호|주민등록증|여권번호|운전면허번호|계좌번호)/g;

  // 홍보·연락처
  var TLD = 'com|net|org|io|kr|xyz|top|info|shop|store|site|online|club|co|tv|app|link|ly|gl|be|cc|gle|ee|dev|biz|pro|vip|live|fun|icu|cyou|click|page|bio|ink|one|run|zip|wiki|news|blog';
  var URL_RE = new RegExp(
    '(?:https?:\\/\\/[^\\s]{2,}' +
    '|www\\.[a-z0-9-]+(?:\\.[a-z0-9-]+)+' +
    '|(?:[a-z0-9][a-z0-9-]*\\.)+(?:' + TLD + ')(?![a-z]))', 'g');
  var PHONE_RE = /(?:\+?82[-.]?)?0?1[016789][-.]?\d{3,4}[-.]?\d{4}|0(?:2|[3-6][1-5])[-.]?\d{3,4}[-.]?\d{4}/g;
  var EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g;
  var OPENCHAT_RE = /(?:오픈채팅|오픈챗|오픈카톡|오픈톡|open\s*chat|openchat|open\.kakao|kakao\.com|kakao\.me|kakaotalk\.com)/g;
  var TELEGRAM_RE = /(?:텔레그램|텔레그람|텔레그림|텔레방|telegram|(?:^|[^a-z])t\.me(?:[^a-z]|$)|tg:\/\/)/g;
  var KAKAO_ID_RE = /(?:카톡|카카오톡|카카오|kakao\s*talk|kakao)\s*(?:id|아이디)?\s*[:：]?\s*(?:[a-z][a-z0-9_.-]{3,}|\d{4,})/g;
  var ID_COLON_RE = /(?:아이디|id)\s*[:：]\s*[a-z0-9_.-]{4,}/g;
  var CONTACT_CTA_RE = /(?:카톡|카카오톡|카카오|인스타|인스타그램|텔레그램|텔레|디엠|dm|오픈채팅|프로필|쪽지|문자|메일|전화)\s*(?:으로|로|으로는)?\s*(?:주세요|주세여|주셈|바랍니다|부탁|추가|연락|문의|디엠|dm|환영|가능|주시면|남겨)/g;
  var GAMBLING_RE = /(?:바카라|카지노|스포츠토토|토토사이트|사설토토|토토배팅|먹튀|슬롯머신|온라인카지노|배팅사이트|꽁머니)/g;

  // 도배 콤보 점수: A(행동 유도) 1개 이상 + (A+B) 2개 이상, 또는 B 3개 이상 → 차단
  var COMBO_A = [
    ['가입', /가입/],
    ['추천', /추천인|추천\s*코드|초대\s*코드|초대코드|레퍼럴|리퍼럴/],
    ['클릭', /클릭/],
    ['접속', /접속/],
    ['링크', /링크|(?:^|[^a-z])link(?:[^a-z]|$)/],
    ['문의', /문의/],
    ['연락', /연락/],
    ['쪽지', /쪽지/],
    ['handle', /@[a-z0-9_.]{4,}/]
  ];
  var COMBO_B = [
    ['수익', /수익/], ['부업', /부업/], ['재테크', /재테크/],
    ['알바', /알바|아르바이트/], ['돈벌', /돈\s*벌/], ['용돈', /용돈/],
    ['이벤트', /이벤트/], ['당첨', /당첨/], ['무료', /무료/], ['공짜', /공짜/],
    ['쿠폰', /쿠폰/], ['할인', /할인/], ['선착순', /선착순/], ['한정', /한정/],
    ['리딩', /리딩/], ['팔로우', /팔로우/], ['구독', /구독/]
  ];

  var CODE_MESSAGES = {
    OK: '',
    BANNED_WORD: '욕설·비방·개인정보·선거 금지어가 있어요',
    PROMO_SPAM: '홍보·연락처 도배가 감지됐어요'
  };

  /* ──────────────────────────────────────────────────────────
   * 3. 문맥 guard
   * ────────────────────────────────────────────────────────── */
  function guardKkeojyeo(ctx, s, e) {
    var after = ctx.clean.slice(e, e + 10);
    // "불이 꺼져", "화면이 꺼져 있어" 같은 정상 서술
    if (/^\s*(?:있|가요|가서|가는|갔다|가버|지고|지면|지는|졌|져서|져요|져있|져버)/.test(after)) return false;
    var before = ctx.clean.slice(Math.max(0, s - 10), s);
    if (/(?:불|등|전원|화면|전등|스위치|티비|tv|컴퓨터|폰|앱|전기|조명|히터|에어컨|난방|라이트|light)[이가을를은는도]?\s*$/.test(before)) return false;
    return true;
  }

  function guardDakchyeo(ctx, s, e) {
    // "파도가 닥쳐오는" 같은 정상 서술 (붙여 쓴 경우만)
    if (/^(?:오|왔|온|올|들|드|쳐)/.test(ctx.clean.slice(e, e + 4))) return false;
    return true;
  }

  // 공백을 넣어 우회한 경우("시 발", "병 신", "존 나")에 뒤 글자가 정상 단어의
  // 이어짐(시 발표·시 발목·병 신고·존 나한테 …)이면 욕설로 보지 않는다.
  var SPACED_OK_NEXT = '놈년새아이야같것짓씨들때왜뭐진정존하느어응라';
  function guardSpacedNormal(ctx, s, e, m) {
    if (!/\s/.test(m[0])) return true;
    if (e >= ctx.clean.length) return true;
    var next = ctx.clean.charAt(e);
    if (!/[가-힣]/.test(next)) return true;
    return SPACED_OK_NEXT.indexOf(next) !== -1;
  }

  // "5개년", "몇 개년 계획" 같은 정상 단어 오탐 방지
  function guardGaenyeom(ctx, s, e, m) {
    if (m[0].charAt(m[0].length - 1) !== '년') return true;
    var before = ctx.clean.slice(0, s);
    if (/(?:몇|수|수십|여러|매)\s*$/.test(before)) return false;
    return true;
  }

  function guard18(ctx, s, e, m) {
    var text = m[0];
    var prev = s > 0 ? ctx.clean.charAt(s - 1) : '';
    var next = e < ctx.clean.length ? ctx.clean.charAt(e) : '';
    if (text.charAt(0) === '1') {
      // 2018 · 180 · 1800 같은 다른 숫자 안의 '18'은 무시
      if (prev && RE_DIGIT.test(prev)) return false;
      if (next && RE_DIGIT.test(next)) return false;
      // 18.5 · 18,000 같은 소수·천 단위 숫자
      if (/^[.,]\d/.test(ctx.clean.slice(e, e + 2))) return false;
    }
    var after = ctx.clean.slice(e);
    // 수량·나이·날짜·번호 단위가 바로 뒤에 오면 정상 숫자
    if (/^\s*(?:년|월|일|시|분|초|개|회|호|층|명|위|세|살|번|대|기|주|쪽|줄|칸|도|%|cm|km|kg|ml|배|만|천|억|조|째|강|종|차|인|경기|홀|프로)/.test(after)) return false;
    var before = ctx.clean.slice(0, s);
    if (/(?:제|총|약|상위|하위|전체|번호|등)\s*$/.test(before)) return false;
    return true;
  }

  /* ──────────────────────────────────────────────────────────
   * 4. 검사 엔진
   * ────────────────────────────────────────────────────────── */
  function buildContext(input) {
    var clean = normalize(input);
    var compact = '';
    var map = [];
    var c2k = [];
    var k = 0;
    for (var i = 0; i < clean.length; i++) {
      c2k[i] = k;
      var ch = clean.charAt(i);
      if (RE_KEEP.test(ch)) { compact += ch; map.push(i); k++; }
    }
    c2k[clean.length] = k;
    var wl = [];
    for (var w = 0; w < WHITELIST.length; w++) {
      var word = WHITELIST[w];
      var at = 0, idx;
      while ((idx = compact.indexOf(word, at)) !== -1) {
        wl.push([idx, idx + word.length]);
        at = idx + 1;
      }
    }
    return { clean: clean, compact: compact, map: map, c2k: c2k, wl: wl };
  }

  function coveredClean(ctx, s, e) {
    if (!ctx.wl.length) return false;
    var cs = ctx.c2k[s];
    var ce = ctx.c2k[e];
    for (var i = 0; i < ctx.wl.length; i++) {
      if (ctx.wl[i][0] <= cs && ce <= ctx.wl[i][1]) return true;
    }
    return false;
  }

  function coveredCompact(ctx, cs, ce) {
    if (!ctx.wl.length) return false;
    for (var i = 0; i < ctx.wl.length; i++) {
      if (ctx.wl[i][0] <= cs && ce <= ctx.wl[i][1]) return true;
    }
    return false;
  }

  function deobfuscate(clean) {
    var s = clean;
    // spam [.] com · spam(.)com · spam{.}com
    s = s.replace(/\s*[[({<]\s*\.\s*[\])}>]\s*/g, '.');
    // naver닷컴 · naver닷넷 · naver점컴
    s = s.replace(/([a-z0-9])\s*닷\s*컴/g, '$1.com').replace(/([a-z0-9])\s*닷\s*넷/g, '$1.net')
         .replace(/([a-z0-9])\s*닷\s*오알지/g, '$1.org').replace(/([a-z0-9])\s*점\s*컴/g, '$1.com')
         .replace(/([a-z0-9])\s*점\s*넷/g, '$1.net');
    // spam닷com · spam점com
    var tldAlt = '(?:' + TLD + ')';
    s = s.replace(new RegExp('([a-z0-9])\\s*(?:닷|점|도트)\\s*(?=' + tldAlt + '(?![a-z]))', 'g'), '$1.');
    // 점 앞뒤 공백 제거 ("spam . com")
    s = s.replace(/\s*\.\s*/g, '.');
    // hxxp:// · h**p://
    s = s.replace(/(?:hxxps?|h\*\*ps?)\s*:\s*\/\s*\//g, 'http://');
    return s;
  }

  function addHit(out, id, cat, code) {
    if (out.seen[id]) return;
    out.seen[id] = true;
    out.hits.push({ id: id, category: cat, code: code });
  }

  function execAll(re, text, fn) {
    re.lastIndex = 0;
    var m;
    while ((m = re.exec(text)) !== null) {
      if (!m[0].length) { re.lastIndex++; continue; }
      if (fn(m) === true) break;
    }
  }

  function checkText(input, options) {
    var opts = options || {};
    var ctx = buildContext(input);
    var out = { seen: {}, hits: [] };

    if (ctx.clean) {
      // (1) 문장 단위 규칙 (한글 음절·영문)
      for (var i = 0; i < CLEAN_RULES.length; i++) {
        var rule = CLEAN_RULES[i];
        execAll(rule.re, ctx.clean, function (m) {
          var s = m.index;
          var e = s + m[0].length;
          if (rule.bl === 'ko') {
            if (s > 0 && RE_KEEP.test(ctx.clean.charAt(s - 1))) return false;
          } else if (rule.bl === 'latin') {
            if (s > 0 && RE_LATIN.test(ctx.clean.charAt(s - 1))) return false;
          }
          if (rule.br) {
            if (e < ctx.clean.length && RE_LATIN.test(ctx.clean.charAt(e))) return false;
          }
          if (rule.wl && coveredClean(ctx, s, e)) return false;
          if (rule.guard && !rule.guard(ctx, s, e, m)) return false;
          addHit(out, rule.id, rule.cat, rule.code);
          return true;
        });
      }

      // (2) 초성(자모) 규칙 — 공백·기호 제거 compact
      for (var j = 0; j < COMPACT_RULES.length; j++) {
        var cRule = COMPACT_RULES[j];
        execAll(cRule.re, ctx.compact, function (m) {
          var cs = m.index;
          var ce = cs + m[0].length;
          if (coveredCompact(ctx, cs, ce)) return false;
          addHit(out, cRule.id, cRule.cat, cRule.code);
          return true;
        });
      }

      // (3) 기존 앱과 동일한 선거·개인정보 금지어
      if (opts.politics !== false) {
        execAll(POLICY_RE, ctx.clean, function () {
          addHit(out, 'policy.election', 'POLICY', 'BANNED_WORD');
          return true;
        });
      }
      execAll(PII_RE, ctx.clean, function () {
        addHit(out, 'policy.pii', 'PII', 'BANNED_WORD');
        return true;
      });

      // (4) 홍보·연락처 도배
      if (opts.spam !== false) {
        var deob = deobfuscate(ctx.clean);
        var flat = deob.replace(RE_SPACE, '');

        execAll(URL_RE, deob, function () {
          addHit(out, 'spam.url', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(OPENCHAT_RE, ctx.clean, function () {
          addHit(out, 'spam.openchat', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(TELEGRAM_RE, ctx.clean, function () {
          addHit(out, 'spam.telegram', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(CONTACT_CTA_RE, ctx.clean, function () {
          addHit(out, 'spam.contact_cta', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(GAMBLING_RE, ctx.clean, function () {
          addHit(out, 'spam.gambling', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(KAKAO_ID_RE, ctx.clean, function (m) {
          // '카톡 id' 처럼 id 토큰이 비속어/일반영단어가 아닌 실제 ID 형태일 때만
          addHit(out, 'spam.kakaoid', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(ID_COLON_RE, ctx.clean, function () {
          addHit(out, 'spam.kakaoid', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        execAll(EMAIL_RE, flat, function () {
          addHit(out, 'spam.email', 'SPAM', 'PROMO_SPAM');
          return true;
        });
        // 전화번호: flat(공백 제거)에서 찾되 숫자 경계 확인
        execAll(PHONE_RE, flat, function (m) {
          var s = m.index, e = s + m[0].length;
          if (s > 0 && RE_DIGIT.test(flat.charAt(s - 1))) return false;
          if (e < flat.length && RE_DIGIT.test(flat.charAt(e))) return false;
          addHit(out, 'spam.phone', 'SPAM', 'PROMO_SPAM');
          return true;
        });

        // 콤보 점수
        var aKeys = {}, bKeys = {}, aCount = 0, bCount = 0;
        var kIdx;
        for (kIdx = 0; kIdx < COMBO_A.length; kIdx++) {
          COMBO_A[kIdx][1].lastIndex = 0;
          if (COMBO_A[kIdx][1].test(ctx.clean) && !aKeys[COMBO_A[kIdx][0]]) { aKeys[COMBO_A[kIdx][0]] = 1; aCount++; }
        }
        for (kIdx = 0; kIdx < COMBO_B.length; kIdx++) {
          COMBO_B[kIdx][1].lastIndex = 0;
          if (COMBO_B[kIdx][1].test(ctx.clean) && !bKeys[COMBO_B[kIdx][0]]) { bKeys[COMBO_B[kIdx][0]] = 1; bCount++; }
        }
        if ((aCount >= 1 && aCount + bCount >= 2) || bCount >= 3) {
          addHit(out, 'spam.combo', 'SPAM', 'PROMO_SPAM');
        }
      }
    }

    var cats = [];
    var codes = [];
    for (var h = 0; h < out.hits.length; h++) {
      if (cats.indexOf(out.hits[h].category) === -1) cats.push(out.hits[h].category);
      if (codes.indexOf(out.hits[h].code) === -1) codes.push(out.hits[h].code);
    }
    var code = codes.indexOf('BANNED_WORD') !== -1 ? 'BANNED_WORD'
      : (codes.indexOf('PROMO_SPAM') !== -1 ? 'PROMO_SPAM' : 'OK');
    return {
      ok: code === 'OK',
      code: code,
      codes: codes,
      categories: cats,
      hits: out.hits,
      message: CODE_MESSAGES[code] || '',
      normalized: ctx.clean,
      version: VERSION
    };
  }

  function checkFields(fields, options) {
    var list;
    if (Array.isArray(fields)) list = fields;
    else if (fields && typeof fields === 'object') {
      list = [];
      for (var k in fields) if (Object.prototype.hasOwnProperty.call(fields, k)) list.push(fields[k]);
    } else list = [fields];
    var parts = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] != null && String(list[i]).length) parts.push(String(list[i]));
    }
    return checkText(parts.join(' \n '), options);
  }

  function quickCheck(input, options) {
    return checkText(input, options).ok;
  }

  return {
    version: VERSION,
    codes: { OK: 'OK', BANNED_WORD: 'BANNED_WORD', PROMO_SPAM: 'PROMO_SPAM' },
    messages: CODE_MESSAGES,
    whitelist: WHITELIST.slice(),
    normalize: normalize,
    deobfuscate: deobfuscate,
    checkText: checkText,
    checkFields: checkFields,
    quickCheck: quickCheck
  };
});
