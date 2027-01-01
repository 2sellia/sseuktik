/*!
 * 슥틱(SSEUKTIK) — 바이럴 키트 (viral-kit.js) v1.0.0
 * ============================================================
 * 외부 요청 0 · 외부 의존 0 · CDN 0% — 오프라인에서도 그대로 동작하는 클래식 스크립트.
 * 브라우저에서는 window.SSEUK_VIRAL, Node 에서는 module.exports 로 노출된다.
 *
 * 담긴 것 (3종):
 *   1. generateQrSvg(url, options)       순수 JS QR 코드 생성기 → SVG 문자열
 *        - Byte 모드 · Version 1~6 자동 선택 · Error Correction L/M/Q/H(기본 M) · 마스크 0~7 자동 최적화
 *        - UTF-8 인코딩(비ASCII가 있으면 ECI 26 헤더) · 외부 CDN·이미지 요청 0
 *        - generateQrMatrix(url, options) 로 모듈 불린 행렬도 꺼낼 수 있다(검증·캔버스용).
 *   2. buildEmbedSnippet({ questionId, title, yesLbl, noLbl, url })
 *        - 블로그·노션·웹사이트용 안전한 iframe + 경량 카드 HTML 임베드 코드 (XSS 이스케이프 철저)
 *   3. buildShortformScript({ question, yesLbl, noLbl, yesPct, cat })
 *        - 공식 틱톡/쇼츠/릴스 15초 대본 자동 생성 ("오늘의 1줄 논쟁")
 *          0~3초 훅 · 3~8초 갈등 제시 · 8~12초 결과 공개 · 12~15초 댓글 유도 CTA
 *
 * 규칙: 새 localStorage 키 0 · 외부 링크/요청 0 · 결과는 deepFreeze 된 읽기 전용.
 *       index.html · app.css · sw.js 는 건드리지 않는 독립 모듈(로드만 하면 됨).
 *
 * 사용 예 (브라우저, index.html 메인 스크립트보다 먼저 로드):
 *   <script src="viral-kit.js"></script>
 *   var V = window.SSEUK_VIRAL;
 *   var svg  = V.generateQrSvg("https://sseuktik.2sellia.workers.dev/?q=s1", { ecc: "M", size: 320 });
 *   var code = V.buildEmbedSnippet({ questionId: "s1", title: card.q, yesLbl: card.yesLbl, noLbl: card.noLbl });
 *   var sc   = V.buildShortformScript({ question: card.q, yesLbl: card.yesLbl, noLbl: card.noLbl, yesPct: 51, cat: card.cat });
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_VIRAL = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function (root) {
  "use strict";

  var VERSION = "1.0.0";
  var BASE_URL = "https://sseuktik.2sellia.workers.dev/";
  var TOPIC_TITLE = "오늘의 1줄 논쟁";

  /* ──────────────────────────────────────────────────────────
   * 0. 공통 헬퍼
   * ────────────────────────────────────────────────────────── */
  function isObj(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function deepFreeze(obj) {
    if (!obj || typeof obj !== "object") return obj;
    try {
      Object.freeze(obj);
      Object.keys(obj).forEach(function (k) { deepFreeze(obj[k]); });
    } catch (_) { /* 무시 */ }
    return obj;
  }

  function makeErr(code, message, extra) {
    var e = new Error(message);
    e.code = code;
    if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
    return e;
  }

  function clampInt(v, min, max, dflt) {
    var n = typeof v === "number" ? v : Number(v);
    if (!isFinite(n)) return dflt;
    n = Math.round(n);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function intInRange(v, min, max, dflt, code, label) {
    if (v === undefined || v === null) return dflt;
    if (typeof v !== "number" || !isFinite(v) || Math.floor(v) !== v) {
      throw makeErr(code, label + " 값은 " + min + "~" + max + " 사이의 정수여야 해요.");
    }
    if (v < min || v > max) {
      throw makeErr(code, label + " 값은 " + min + "~" + max + " 사이의 정수여야 해요.");
    }
    return v;
  }

  // 코드 포인트 단위로 안전하게 자르기 (서로게이트 페어가 반토막 나지 않게)
  function sliceCodePoints(str, max) {
    var arr = Array.from(str);
    if (arr.length <= max) return str;
    return arr.slice(0, max).join("") + "…";
  }

  // 제어문자 제거 + 연속 공백 1칸 + 앞뒤 trim → 한 줄
  function cleanLine(raw, max, dflt) {
    if (raw === undefined || raw === null) return dflt;
    var s = String(raw)
      .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!s) return dflt;
    return max ? sliceCodePoints(s, max) : s;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/`/g, "&#96;");
  }

  function escapeXml(s) { return escapeHtml(s); }

  function hashString(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // 수동 UTF-8 인코더 (TextEncoder 없는 구형 웹뷰·샌드박스에서도 동작)
  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF) {
        if (i + 1 < str.length) {
          var c2 = str.charCodeAt(i + 1);
          if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
            c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
            i++;
          } else { c = 0xFFFD; }
        } else { c = 0xFFFD; }
      } else if (c >= 0xDC00 && c <= 0xDFFF) { c = 0xFFFD; }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  /* ──────────────────────────────────────────────────────────
   * 1. 순수 JS QR 코드 (ISO/IEC 18004 · Byte 모드 · Version 1~6)
   * ────────────────────────────────────────────────────────── */
  var QR_ECC_LEVELS = ["L", "M", "Q", "H"];
  var QR_MAX_VERSION = 6;
  var QR_DEFAULT_ECC = "M";
  var QR_FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  // Version 1~6 · EC 블록 표 (ISO/IEC 18004 Table 9)
  //   ec: 블록당 EC 코드워드 수 · groups: [[블록 수, 블록당 데이터 코드워드 수], ...]
  var QR_EC_SPEC = {
    1: { L: { ec: 7, groups: [[1, 19]] }, M: { ec: 10, groups: [[1, 16]] }, Q: { ec: 13, groups: [[1, 13]] }, H: { ec: 17, groups: [[1, 9]] } },
    2: { L: { ec: 10, groups: [[1, 34]] }, M: { ec: 16, groups: [[1, 28]] }, Q: { ec: 22, groups: [[1, 22]] }, H: { ec: 28, groups: [[1, 16]] } },
    3: { L: { ec: 15, groups: [[1, 55]] }, M: { ec: 26, groups: [[1, 44]] }, Q: { ec: 18, groups: [[2, 17]] }, H: { ec: 22, groups: [[2, 13]] } },
    4: { L: { ec: 20, groups: [[1, 80]] }, M: { ec: 18, groups: [[2, 32]] }, Q: { ec: 26, groups: [[2, 24]] }, H: { ec: 16, groups: [[4, 9]] } },
    5: { L: { ec: 26, groups: [[1, 108]] }, M: { ec: 24, groups: [[2, 43]] }, Q: { ec: 18, groups: [[2, 15], [2, 16]] }, H: { ec: 22, groups: [[2, 11], [2, 12]] } },
    6: { L: { ec: 18, groups: [[2, 68]] }, M: { ec: 16, groups: [[4, 27]] }, Q: { ec: 24, groups: [[4, 19]] }, H: { ec: 28, groups: [[4, 15]] } }
  };

  // Version 2~6 정렬 패턴 중심 좌표 (Version 1 은 없음)
  var QR_ALIGN_POS = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34]
  };

  // GF(256) · 다항식 x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
  var GF_EXP = null;
  var GF_LOG = null;
  function initGalois() {
    if (GF_EXP) return;
    GF_EXP = new Array(512);
    GF_LOG = new Array(256);
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  }

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  var RS_GEN_CACHE = {};
  // degree 차 생성 다항식 ∏_{i=0}^{degree-1}(x - α^i) · g[0] 이 최고차항(1)
  function rsGenerator(degree) {
    if (RS_GEN_CACHE[degree]) return RS_GEN_CACHE[degree];
    initGalois();
    var g = [1];
    for (var i = 0; i < degree; i++) {
      var ng = new Array(g.length + 1);
      for (var k = 0; k < ng.length; k++) ng[k] = 0;
      for (var j = 0; j < g.length; j++) {
        ng[j] ^= g[j];
        ng[j + 1] ^= gfMul(g[j], GF_EXP[i]);
      }
      g = ng;
    }
    RS_GEN_CACHE[degree] = g;
    return g;
  }

  // 데이터 코드워드 배열의 Reed-Solomon 나머지(EC 코드워드) 계산
  function rsRemainder(data, gen) {
    var deg = gen.length - 1;
    var res = new Array(deg);
    for (var z = 0; z < deg; z++) res[z] = 0;
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      for (var s = 0; s < deg - 1; s++) res[s] = res[s + 1];
      res[deg - 1] = 0;
      for (var j = 0; j < deg; j++) res[j] ^= gfMul(gen[j + 1], factor);
    }
    return res;
  }

  function normalizeEcc(raw) {
    if (raw === undefined || raw === null || raw === "") return QR_DEFAULT_ECC;
    var s = String(raw).trim().toUpperCase();
    if (QR_ECC_LEVELS.indexOf(s) < 0) {
      throw makeErr("QR_BAD_ECC", "ecc 는 L · M · Q · H 중 하나여야 해요. (받은 값: " + String(raw) + ")");
    }
    return s;
  }

  function totalDataCodewords(version, ecc) {
    var spec = QR_EC_SPEC[version][ecc];
    var total = 0;
    for (var i = 0; i < spec.groups.length; i++) total += spec.groups[i][0] * spec.groups[i][1];
    return total;
  }

  // 해당 ECC 의 Version 1~6 별 ASCII(Byte 모드) 최대 바이트 수
  function qrCapacity(ecc) {
    var name = normalizeEcc(ecc);
    var out = [];
    for (var v = 1; v <= QR_MAX_VERSION; v++) {
      var td = totalDataCodewords(v, name);
      out.push({ version: v, modules: v * 4 + 17, dataCodewords: td, maxBytes: Math.floor((td * 8 - 4 - 8) / 8) });
    }
    return deepFreeze(out);
  }

  // 마스크 적용 판정 (row = y, col = x)
  function qrMaskBit(mask, x, y) {
    switch (mask) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function qrFormatBits(ecc, mask) {
    var data = (QR_FORMAT_BITS[ecc] << 3) | mask;
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  // ISO/IEC 18004 페널티 점수 (낮을수록 좋은 마스크)
  var PENALTY_PAT_A = [true, false, true, true, true, false, true, false, false, false, false];
  var PENALTY_PAT_B = [false, false, false, false, true, false, true, true, true, false, true];

  function scanPenaltyLine(line) {
    var score = 0;
    var n = line.length;
    for (var i = 0; i + 11 <= n; i++) {
      var a = true, b = true;
      for (var k = 0; k < 11; k++) {
        if (line[i + k] !== PENALTY_PAT_A[k]) a = false;
        if (line[i + k] !== PENALTY_PAT_B[k]) b = false;
        if (!a && !b) break;
      }
      if (a) score += 40;
      if (b) score += 40;
    }
    return score;
  }

  function qrPenalty(modules, size) {
    var score = 0, x, y, run, color, dark = 0;

    // 규칙 1: 행·열 같은 색 5개 이상 연속 → 3 + (초과분)
    for (y = 0; y < size; y++) {
      run = 1; color = modules[y][0];
      for (x = 1; x < size; x++) {
        if (modules[y][x] === color) {
          run++;
          if (run === 5) score += 3; else if (run > 5) score += 1;
        } else { color = modules[y][x]; run = 1; }
      }
    }
    for (x = 0; x < size; x++) {
      run = 1; color = modules[0][x];
      for (y = 1; y < size; y++) {
        if (modules[y][x] === color) {
          run++;
          if (run === 5) score += 3; else if (run > 5) score += 1;
        } else { color = modules[y][x]; run = 1; }
      }
    }

    // 규칙 2: 2×2 같은 색 블록 → 3
    for (y = 0; y < size - 1; y++) {
      for (x = 0; x < size - 1; x++) {
        var c = modules[y][x];
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) score += 3;
      }
    }

    // 규칙 3: 1:1:3:1:1 파인더 유사 패턴(양방향) → 40
    var rowBuf = new Array(size);
    var colBuf = new Array(size);
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        var m = modules[y][x];
        if (m) dark++;
        rowBuf[x] = m;
        colBuf[x] = modules[x][y];
      }
      score += scanPenaltyLine(rowBuf);
      score += scanPenaltyLine(colBuf);
    }

    // 규칙 4: 어두운 모듈 비율 50% 에서 5% 벗어날 때마다 10
    var pct = dark * 100 / (size * size);
    score += 10 * Math.floor(Math.abs(pct - 50) / 5);

    return score;
  }

  // QR 모듈 행렬 생성 (핵심)
  function buildQrMatrix(text, options) {
    if (typeof text !== "string" || text.length === 0) {
      throw makeErr("QR_BAD_TEXT", "QR 코드에 담을 텍스트(url)는 비어 있지 않은 문자열이어야 해요.");
    }
    var opts = isObj(options) ? options : {};
    var ecc = normalizeEcc(opts.ecc);
    var maxVersion = intInRange(opts.maxVersion, 1, QR_MAX_VERSION, QR_MAX_VERSION, "QR_BAD_MAX_VERSION", "maxVersion");
    var marginOpt = opts.margin; // buildQrMatrix 는 margin 미사용(무시)

    var bytes = utf8Bytes(text);
    var needsEci = false;
    for (var bi = 0; bi < bytes.length; bi++) { if (bytes[bi] > 0x7F) { needsEci = true; break; } }

    // 담을 수 있는 가장 작은 Version 선택 (Byte 모드: 4비트 모드 + 8비트 길이 + 8비트×N + [ECI 12비트])
    var overheadBits = (needsEci ? 12 : 0) + 4 + 8;
    var version = 0;
    var totalDataCw = 0;
    for (var v = 1; v <= maxVersion; v++) {
      var td = totalDataCodewords(v, ecc);
      if (overheadBits + bytes.length * 8 <= td * 8) { version = v; totalDataCw = td; break; }
    }
    if (!version) {
      var maxTd = totalDataCodewords(maxVersion, ecc);
      var maxBytes = Math.floor((maxTd * 8 - 4 - 8 - (needsEci ? 12 : 0)) / 8);
      throw makeErr(
        "QR_TOO_LONG",
        "QR 코드에 담기엔 텍스트가 너무 길어요. (ECC " + ecc + " · Version 1~" + maxVersion + " 최대 " + maxBytes + "바이트, 현재 " + bytes.length + "바이트)",
        { maxBytes: maxBytes, bytes: bytes.length, ecc: ecc, maxVersion: maxVersion }
      );
    }

    var maskOpt = "auto";
    if (opts.mask !== undefined && opts.mask !== null && opts.mask !== "auto") {
      maskOpt = intInRange(opts.mask, 0, 7, "auto", "QR_BAD_MASK", "mask");
    }

    // ── 비트 스트림 → 데이터 코드워드
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }
    if (needsEci) { pushBits(0x07, 4); pushBits(26, 8); } // ECI 26 = UTF-8
    pushBits(0x04, 4);                                    // Byte 모드
    pushBits(bytes.length, 8);                            // Version 1~9 문자 수 카운트 = 8비트
    for (var b = 0; b < bytes.length; b++) pushBits(bytes[b], 8);

    var capBits = totalDataCw * 8;
    var termLen = Math.min(4, capBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    var dataCw = [];
    for (var i = 0; i < bits.length; i += 8) {
      var byteVal = 0;
      for (var j = 0; j < 8; j++) byteVal = (byteVal << 1) | bits[i + j];
      dataCw.push(byteVal);
    }
    var padPattern = [0xEC, 0x11];
    var pi = 0;
    while (dataCw.length < totalDataCw) dataCw.push(padPattern[pi++ % 2]);

    // ── 블록 분할 · EC 계산 · 인터리브
    var spec = QR_EC_SPEC[version][ecc];
    var gen = rsGenerator(spec.ec);
    var blocks = [];
    var off = 0;
    for (var gi = 0; gi < spec.groups.length; gi++) {
      var count = spec.groups[gi][0];
      var dlen = spec.groups[gi][1];
      for (var k = 0; k < count; k++) {
        var d = dataCw.slice(off, off + dlen);
        off += dlen;
        blocks.push({ data: d, ec: rsRemainder(d, gen) });
      }
    }
    var codewords = [];
    var maxDlen = 0;
    for (var q = 0; q < blocks.length; q++) maxDlen = Math.max(maxDlen, blocks[q].data.length);
    for (var di = 0; di < maxDlen; di++) {
      for (var bi2 = 0; bi2 < blocks.length; bi2++) {
        if (di < blocks[bi2].data.length) codewords.push(blocks[bi2].data[di]);
      }
    }
    for (var ei = 0; ei < spec.ec; ei++) {
      for (var bi3 = 0; bi3 < blocks.length; bi3++) codewords.push(blocks[bi3].ec[ei]);
    }

    // ── 매트릭스 구성
    var size = version * 4 + 17;
    var modules = [];
    var isFn = [];
    for (var yy = 0; yy < size; yy++) {
      var row = new Array(size), frow = new Array(size);
      for (var xx = 0; xx < size; xx++) { row[xx] = false; frow[xx] = false; }
      modules.push(row);
      isFn.push(frow);
    }
    function setFn(x, y, dark) {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      modules[y][x] = !!dark;
      isFn[y][x] = true;
    }

    // 타임밍 패턴 (파인더보다 먼저 — 파인더가 양끝을 덮어쓴다)
    for (var t = 0; t < size; t++) {
      setFn(6, t, t % 2 === 0);
      setFn(t, 6, t % 2 === 0);
    }

    // 파인더 패턴 + 분리자 (중심 3,3 / size-4,3 / 3,size-4)
    function drawFinder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4);
        }
      }
    }
    drawFinder(3, 3);
    drawFinder(size - 4, 3);
    drawFinder(3, size - 4);

    // 정렬 패턴 (Version 2~6)
    var pos = QR_ALIGN_POS[version];
    for (var ai = 0; ai < pos.length; ai++) {
      for (var aj = 0; aj < pos.length; aj++) {
        if ((ai === 0 && aj === 0) || (ai === 0 && aj === pos.length - 1) || (ai === pos.length - 1 && aj === 0)) continue;
        var ax = pos[ai], ay = pos[aj];
        for (var ady = -2; ady <= 2; ady++) {
          for (var adx = -2; adx <= 2; adx++) {
            setFn(ax + adx, ay + ady, Math.max(Math.abs(adx), Math.abs(ady)) !== 1);
          }
        }
      }
    }

    // 포맷 정보 자리 예약 (일단 흰색) + 항상 어두운 모듈
    for (var f1 = 0; f1 <= 5; f1++) setFn(8, f1, false);
    setFn(8, 7, false);
    setFn(8, 8, false);
    setFn(7, 8, false);
    for (var f2 = 9; f2 < 15; f2++) setFn(14 - f2, 8, false);
    for (var f3 = 0; f3 < 8; f3++) setFn(size - 1 - f3, 8, false);
    for (var f4 = 8; f4 < 15; f4++) setFn(8, size - 15 + f4, false);
    setFn(8, size - 8, true);

    // 데이터 비트 지그재그 배치 (오른쪽 아래 → 위/아래 번갈아, 타이밍 열 6 은 건너뜀)
    var totalBits = codewords.length * 8;
    var bitIdx = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (var col = 0; col < 2; col++) {
          var px = right - col;
          var upward = ((right + 1) & 2) === 0;
          var py = upward ? size - 1 - vert : vert;
          if (!isFn[py][px] && bitIdx < totalBits) {
            modules[py][px] = ((codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
        }
      }
    }

    function applyMask(mask) {
      for (var my = 0; my < size; my++) {
        for (var mx = 0; mx < size; mx++) {
          if (!isFn[my][mx] && qrMaskBit(mask, mx, my)) modules[my][mx] = !modules[my][mx];
        }
      }
    }

    function drawFormat(mask) {
      var fb = qrFormatBits(ecc, mask);
      function bit(n) { return ((fb >>> n) & 1) === 1; }
      for (var i1 = 0; i1 <= 5; i1++) setFn(8, i1, bit(i1));
      setFn(8, 7, bit(6));
      setFn(8, 8, bit(7));
      setFn(7, 8, bit(8));
      for (var i2 = 9; i2 < 15; i2++) setFn(14 - i2, 8, bit(i2));
      for (var i3 = 0; i3 < 8; i3++) setFn(size - 1 - i3, 8, bit(i3));
      for (var i4 = 8; i4 < 15; i4++) setFn(8, size - 15 + i4, bit(i4));
      setFn(8, size - 8, true);
    }

    // 마스크 선택 (auto = 페널티 최소)
    var usedMask = 0;
    if (maskOpt === "auto") {
      var bestScore = Infinity;
      for (var m = 0; m < 8; m++) {
        applyMask(m);
        drawFormat(m);
        var sc = qrPenalty(modules, size);
        applyMask(m); // 되돌리기 (XOR 두 번)
        if (sc < bestScore) { bestScore = sc; usedMask = m; }
      }
    } else {
      usedMask = maskOpt;
    }
    applyMask(usedMask);
    drawFormat(usedMask);

    // margin 옵션은 generateQrSvg 에서만 사용(행렬은 순수 모듈만) — 참조만 남겨 lint 경고 방지
    void marginOpt;

    return deepFreeze({
      text: text,
      version: version,
      ecc: ecc,
      mask: usedMask,
      size: size,
      formatBits: qrFormatBits(ecc, usedMask),
      eci: needsEci,
      modules: modules
    });
  }

  // SVG 출력 옵션 검증
  var QR_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[0-9.,%\s]{1,40}\)|[a-zA-Z]{3,20})$/;
  var QR_DEFAULT_DARK = "#07070c";   // 슥틱 딥 네이비
  var QR_DEFAULT_LIGHT = "#ffffff";
  var QR_DEFAULT_MARGIN = 4;         // 조용한 영역(quiet zone) 모듈 수
  var QR_DEFAULT_TITLE = "슥틱 QR 코드";

  function normalizeColor(raw, dflt, name) {
    if (raw === undefined || raw === null || raw === "") return dflt;
    if (typeof raw !== "string") throw makeErr("QR_BAD_COLOR", name + " 색상은 문자열이어야 해요.");
    var s = raw.trim();
    if (s === "none" || s === "transparent") return s.toLowerCase();
    if (!QR_COLOR_RE.test(s)) throw makeErr("QR_BAD_COLOR", name + " 색상 형식이 올바르지 않아요. (#hex · rgb() · 색 이름만 허용)");
    return s;
  }

  /**
   * generateQrSvg(url, options) → SVG 문자열
   * options: { ecc:"M"|"L"|"Q"|"H", mask:"auto"|0..7, maxVersion:1..6, margin:0..16(기본 4),
   *            size:px(16..4096, 기본 = (모듈수+margin*2)*8), dark:"#07070c", light:"#ffffff"|"none",
   *            title:문자열, ariaLabel:문자열, id, className }
   */
  function generateQrSvg(url, options) {
    var opts = isObj(options) ? options : {};
    var mat = buildQrMatrix(url, opts);

    var margin = intInRange(opts.margin, 0, 16, QR_DEFAULT_MARGIN, "QR_BAD_MARGIN", "margin");
    var dark = normalizeColor(opts.dark, QR_DEFAULT_DARK, "dark");
    var light = normalizeColor(opts.light, QR_DEFAULT_LIGHT, "light");
    var dim = mat.size + margin * 2;
    var px = opts.size === undefined || opts.size === null
      ? dim * 8
      : intInRange(opts.size, 16, 4096, dim * 8, "QR_BAD_SIZE", "size");
    var title = opts.title === undefined || opts.title === null ? QR_DEFAULT_TITLE : cleanLine(opts.title, 120, QR_DEFAULT_TITLE);
    var aria = opts.ariaLabel === undefined || opts.ariaLabel === null ? title : cleanLine(opts.ariaLabel, 120, title);

    var idAttr = "";
    if (opts.id !== undefined && opts.id !== null && opts.id !== "") {
      var idStr = String(opts.id);
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(idStr)) throw makeErr("QR_BAD_ID", "id 는 영문·숫자·_·- 40자 이하여야 해요.");
      idAttr = ' id="' + idStr + '"';
    }
    var clsAttr = "";
    if (opts.className !== undefined && opts.className !== null && opts.className !== "") {
      var clsStr = String(opts.className);
      if (!/^[A-Za-z0-9 _-]{1,80}$/.test(clsStr)) throw makeErr("QR_BAD_CLASS", "className 은 영문·숫자·_·-·공백 80자 이하여야 해요.");
      clsAttr = ' class="' + clsStr + '"';
    }

    // 어두운 모듈을 가로 런(run) 단위 path 로 합쳐 크기를 줄인다
    var d = "";
    for (var y = 0; y < mat.size; y++) {
      var x = 0;
      while (x < mat.size) {
        if (!mat.modules[y][x]) { x++; continue; }
        var start = x;
        while (x < mat.size && mat.modules[y][x]) x++;
        var len = x - start;
        d += "M" + (start + margin) + " " + (y + margin) + "h" + len + "v1h-" + len + "z";
      }
    }

    var bg = "";
    if (light !== "none" && light !== "transparent") {
      bg = '<rect width="' + dim + '" height="' + dim + '" fill="' + escapeXml(light) + '"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg"' + idAttr + clsAttr +
      ' viewBox="0 0 ' + dim + " " + dim + '" width="' + px + '" height="' + px + '"' +
      ' role="img" aria-label="' + escapeXml(aria) + '" shape-rendering="crispEdges"' +
      ' data-qr-version="' + mat.version + '" data-qr-ecc="' + mat.ecc + '" data-qr-mask="' + mat.mask + '">' +
      "<title>" + escapeXml(title) + "</title>" +
      bg +
      '<path fill="' + escapeXml(dark) + '" d="' + d + '"/>' +
      "</svg>";
    return svg;
  }

  /* ──────────────────────────────────────────────────────────
   * 2. 임베드 코드 (iframe + 경량 카드 · XSS 이스케이프 철저)
   * ────────────────────────────────────────────────────────── */
  var EMBED_DEFAULT_WIDTH = 360;
  var EMBED_DEFAULT_HEIGHT = 480;
  var EMBED_DEFAULT_TITLE = "슥틱 — 예 아니면 아니오, 한 줄 투표";

  function sanitizeQuestionId(raw) {
    if (raw === undefined || raw === null) return "";
    var s = String(raw).replace(/[^A-Za-z0-9_-]/g, "");
    if (s.length > 128) s = s.slice(0, 128);
    return s;
  }

  // http(s) URL 만 허용 · URL 파서로 위험 문자를 퍼센트 인코딩
  function normalizeUrl(raw, fallback) {
    if (raw === undefined || raw === null || raw === "") return fallback;
    if (typeof raw !== "string") throw makeErr("EMBED_BAD_URL", "url 은 문자열이어야 해요.");
    var s = raw.trim();
    if (!s) return fallback;
    if (s.length > 1024) throw makeErr("EMBED_BAD_URL", "url 이 너무 길어요. (최대 1024자)");
    if (!/^https?:\/\//i.test(s)) throw makeErr("EMBED_BAD_URL", "url 은 http:// 또는 https:// 로 시작해야 해요.");
    var u;
    try {
      u = new URL(s);
    } catch (_) {
      throw makeErr("EMBED_BAD_URL", "주소 형식이 올바르지 않아요.");
    }
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      throw makeErr("EMBED_BAD_URL", "http(s) 주소만 임베드할 수 있어요.");
    }
    return u.href;
  }

  /**
   * buildEmbedUrl({ questionId, url }) → 임베드용 URL (q · embed=1 파라미터 포함)
   */
  function buildEmbedUrl(opts) {
    var o = isObj(opts) ? opts : {};
    var base = normalizeUrl(o.url, BASE_URL);
    var u;
    try { u = new URL(base); } catch (_) { throw makeErr("EMBED_BAD_URL", "주소 형식이 올바르지 않아요."); }
    var qid = sanitizeQuestionId(o.questionId);
    if (qid) u.searchParams.set("q", qid);
    u.searchParams.set("embed", "1");
    return u.href;
  }

  // 카드 하단 링크용 페이지 주소 (embed=1 없이)
  function pageUrlOf(opts) {
    var o = isObj(opts) ? opts : {};
    var base = normalizeUrl(o.url, BASE_URL);
    var u;
    try { u = new URL(base); } catch (_) { throw makeErr("EMBED_BAD_URL", "주소 형식이 올바르지 않아요."); }
    var qid = sanitizeQuestionId(o.questionId);
    if (qid) u.searchParams.set("q", qid);
    return u.href;
  }

  /**
   * buildEmbedSnippet({ questionId, title, yesLbl, noLbl, url, width, height, variant })
   *   variant: "card"(기본) = iframe + 질문 카드 링크 래퍼 · "iframe" = iframe 단독
   *   반환: HTML 문자열 (모든 사용자 입력은 이스케이프되어 속성·본문 어디에도 주입 불가)
   */
  function buildEmbedSnippet(input) {
    if (!isObj(input)) throw makeErr("EMBED_BAD_INPUT", "buildEmbedSnippet({ questionId, title, yesLbl, noLbl, url }) 형태의 객체가 필요해요.");
    var variant = input.variant === undefined || input.variant === null ? "card" : String(input.variant).trim().toLowerCase();
    if (variant !== "card" && variant !== "iframe") {
      throw makeErr("EMBED_BAD_VARIANT", "variant 는 \"card\" 또는 \"iframe\" 이어야 해요.");
    }
    var width = intInRange(input.width, 240, 960, EMBED_DEFAULT_WIDTH, "EMBED_BAD_SIZE", "width");
    var height = intInRange(input.height, 240, 1200, EMBED_DEFAULT_HEIGHT, "EMBED_BAD_SIZE", "height");

    var title = cleanLine(input.title, 120, EMBED_DEFAULT_TITLE);
    var yesLbl = cleanLine(input.yesLbl, 24, "YES");
    var noLbl = cleanLine(input.noLbl, 24, "NO");
    var embedUrl = buildEmbedUrl(input);
    var href = pageUrlOf(input);

    var eTitle = escapeHtml(title);
    var eYes = escapeHtml(yesLbl);
    var eNo = escapeHtml(noLbl);
    var eEmbed = escapeHtml(embedUrl);
    var eHref = escapeHtml(href);
    var iframeTitle = escapeHtml("슥틱 투표: " + title);

    var iframe = '<iframe src="' + eEmbed + '" title="' + iframeTitle + '" width="' + width + '" height="' + height + '"' +
      ' loading="lazy" style="display:block;width:100%;height:' + height + 'px;border:0;background:#07070c"' +
      ' allow="clipboard-write" referrerpolicy="no-referrer-when-downgrade"></iframe>';

    if (variant === "iframe") return iframe;

    return '<div class="sseuk-embed-card" style="max-width:' + width + 'px;border:1px solid #242a40;border-radius:16px;overflow:hidden;background:#07070c;font-family:system-ui,-apple-system,\'Apple SD Gothic Neo\',sans-serif">' +
      iframe +
      '<a href="' + eHref + '" target="_blank" rel="noopener noreferrer nofollow" style="display:block;padding:12px 14px;color:#f4f4fb;text-decoration:none;font-size:14px;line-height:1.45">' +
      '<strong style="font-weight:700">' + eTitle + "</strong><br>" +
      '<span style="color:#a3e635;font-weight:700">YES ' + eYes + "</span>" +
      '<span style="color:#8b93ad"> vs </span>' +
      '<span style="color:#fb7185;font-weight:700">NO ' + eNo + "</span>" +
      '<span style="color:#8b93ad"> · 슥틱에서 투표하기</span>' +
      "</a></div>";
  }

  /* ──────────────────────────────────────────────────────────
   * 3. 숏폼 15초 대본 (틱톡 · 쇼츠 · 릴스 / "오늘의 1줄 논쟁")
   * ────────────────────────────────────────────────────────── */
  var SHORTFORM_TOTAL_SEC = 15;
  var SHORTFORM_CLOSE_MIN = 47;   // quality-helpers 의 초박빙 구간(47~53%)과 동일
  var SHORTFORM_CLOSE_MAX = 53;

  var SHORTFORM_BASE_TAGS = ["#슥틱", "#SSEUKTIK", "#오늘의1줄논쟁"];
  var SHORTFORM_CAT_TAGS = {
    "소비": ["#소비", "#가성비", "#지갑전사"],
    "카톡/연애": ["#연애", "#카톡", "#썸"],
    "직장": ["#직장인", "#회사", "#퇴사각"],
    "인간관계": ["#인간관계", "#친구", "#눈치"],
    "일상": ["#일상", "#고민", "#선택장애"],
    "10대": ["#10대", "#학교", "#고등학생"],
    "20대": ["#20대", "#대학생", "#취준"],
    "30대": ["#30대", "#직장인", "#결혼"],
    "40대+": ["#40대", "#중년", "#인생"]
  };
  var SHORTFORM_DEFAULT_TAGS = ["#밸런스게임", "#논쟁"];

  var HOOK_TPL = [
    function (c) { return { onScreen: TOPIC_TITLE + " · YES vs NO", narration: "잠깐, 이거 답 나와요? “" + c.q + "”" }; },
    function (c) { return { onScreen: "3초 투표 · " + c.topic, narration: "“" + c.q + "” 당신이면 어느 쪽? 3초면 끝나요." }; },
    function (c) { return { onScreen: c.yes + " vs " + c.no, narration: "“" + c.q + "” 이 질문으로 댓글창이 갈렸습니다." }; }
  ];

  var CONFLICT_TPL = [
    function (c) { return { onScreen: c.yes + " vs " + c.no, narration: c.yes + " vs " + c.no + ". 댓글만 봐도 의견이 정확히 반으로 갈려요." }; },
    function (c) { return { onScreen: "누가 이길까?", narration: c.yes + "를 고른 사람과 " + c.no + "를 고른 사람, 서로 절대 못 바꾼대요." }; },
    function (c) {
      var head = c.cat ? c.cat + " 고민 중 최고 난이도. " : "오늘의 고민 중 최고 난이도. ";
      return { onScreen: (c.cat ? c.cat + " · 최고 난이도" : "최고 난이도"), narration: head + c.yes + "? " + c.no + "? 지금 골라야 해요." };
    }
  ];

  var CTA_TPL = [
    function (c) { return { onScreen: "댓글로 " + c.yes + " / " + c.no, narration: "당신은 댓글로 " + c.yes + " 아니면 " + c.no + ", 한 단어만 남겨줘요." }; },
    function (c) { return { onScreen: "팔로우 · 매일 1줄 논쟁", narration: "댓글로 선택을 알려주면 다음 1줄 논쟁 주제로 이어갈게요." }; },
    function () { return { onScreen: "슥틱에서 실시간 투표", narration: "고민된다면 이유도 댓글로. 슥틱 앱에서는 결과가 실시간으로 바뀌어요." }; }
  ];

  function resultTemplates(c) {
    if (c.race === "unknown") {
      return [
        { onScreen: "결과 공개", narration: "결과는 지금도 실시간으로 뒤집히고 있어요." },
        { onScreen: "YES vs NO", narration: "표가 계속 쏟아지는 중이에요. 최종 결과는 슥틱에서 확인!" },
        { onScreen: TOPIC_TITLE, narration: "댓글에서도 표가 갈리고 있어요. 과연 최종 결과는?" }
      ];
    }
    if (c.race === "tie") {
      return [
        { onScreen: "YES " + c.y + "% · NO " + c.n + "%", narration: c.y + " 대 " + c.n + ", 정확히 반반이에요. 한 표도 안 틀려요." },
        { onScreen: "완벽한 반반", narration: "결과는 " + c.y + "% 대 " + c.n + "%! 완벽한 반반, 우열을 못 가려요." },
        { onScreen: "YES " + c.y + "% = NO " + c.n + "%", narration: c.y + "%와 " + c.n + "%로 소름 돋게 반반으로 갈렸어요." }
      ];
    }
    if (c.race === "close") {
      return [
        { onScreen: "초박빙 · " + c.d + "%p 차", narration: "결과는 " + c.y + "% 대 " + c.n + "%, 단 " + c.d + "%p 차이. 역대급 초박빙!" },
        { onScreen: "YES " + c.y + "% · NO " + c.n + "%", narration: c.y + "% 대 " + c.n + "%! " + c.d + "%p 차이로 " + c.lead + "가 아슬아슬하게 앞서요." },
        { onScreen: c.y + " : " + c.n + " · 한 표의 차이", narration: "초박빙 " + c.y + " 대 " + c.n + ". " + c.d + "%p 차이, 한 표가 결과를 바꿨어요." }
      ];
    }
    // yes-lead / no-lead
    return [
      { onScreen: "YES " + c.y + "% · NO " + c.n + "%", narration: "결과는 " + c.y + "% 대 " + c.n + "%, " + c.lead + " 쪽으로 " + c.d + "%p 기울었어요." },
      { onScreen: c.lead + " 우세 · " + c.d + "%p", narration: c.y + "% 대 " + c.n + "%! " + c.d + "%p 차이로 " + c.lead + " 우세, 예상 맞히셨나요?" },
      { onScreen: c.lead + " " + c.d + "%p 앞서", narration: c.lead + "가 " + c.y + "% 대 " + c.n + "%로 " + c.d + "%p 앞서요. 반전은 없을까요?" }
    ];
  }

  /**
   * buildShortformScript({ question, yesLbl, noLbl, yesPct, cat, variant }) → 15초 대본 객체
   * beats: 0~3초 훅 · 3~8초 갈등 제시 · 8~12초 결과 공개 · 12~15초 댓글 유도 CTA
   */
  function buildShortformScript(input) {
    if (!isObj(input)) throw makeErr("SHORTFORM_BAD_INPUT", "buildShortformScript({ question, yesLbl, noLbl, yesPct, cat }) 형태의 객체가 필요해요.");
    var q = cleanLine(input.question, 0, "");
    if (!q) throw makeErr("SHORTFORM_EMPTY_QUESTION", "대본을 만들 질문(question)이 비어 있어요.");
    q = sliceCodePoints(q, 90);

    var yesLbl = cleanLine(input.yesLbl, 12, "YES");
    var noLbl = cleanLine(input.noLbl, 12, "NO");
    var cat = cleanLine(input.cat, 20, "");

    var y = null, n = null, d = 0, race = "unknown";
    if (typeof input.yesPct === "number" && isFinite(input.yesPct)) {
      y = Math.round(Math.max(0, Math.min(100, input.yesPct)));
      n = 100 - y;
      d = Math.abs(y - n);
      if (y === n) race = "tie";
      else if (y >= SHORTFORM_CLOSE_MIN && y <= SHORTFORM_CLOSE_MAX) race = "close";
      else race = y > n ? "yes-lead" : "no-lead";
    }
    var lead = race === "tie" ? "" : (y !== null && y > n ? yesLbl : noLbl);

    var ctx = { q: q, yes: yesLbl, no: noLbl, cat: cat, topic: TOPIC_TITLE, y: y, n: n, d: d, race: race, lead: lead };

    // variant: 숫자를 주면 그 값, 없으면 질문+카테고리 해시로 결정(같은 질문 → 항상 같은 대본)
    var seed;
    if (input.variant !== undefined && input.variant !== null && isFinite(Number(input.variant))) {
      seed = Math.abs(Math.round(Number(input.variant)));
    } else {
      seed = hashString(q + "|" + cat + "|" + yesLbl + "|" + noLbl);
    }

    var resTpl = resultTemplates(ctx);
    var picked = [
      HOOK_TPL[seed % HOOK_TPL.length](ctx),
      CONFLICT_TPL[(seed + 1) % CONFLICT_TPL.length](ctx),
      resTpl[(seed + 2) % resTpl.length],
      CTA_TPL[(seed + 3) % CTA_TPL.length](ctx)
    ];

    var beats = [
      { id: "hook", label: "훅", start: 0, end: 3, time: "0-3초", narration: picked[0].narration, onScreen: picked[0].onScreen },
      { id: "conflict", label: "갈등 제시", start: 3, end: 8, time: "3-8초", narration: picked[1].narration, onScreen: picked[1].onScreen },
      { id: "result", label: "결과 공개", start: 8, end: 12, time: "8-12초", narration: picked[2].narration, onScreen: picked[2].onScreen },
      { id: "cta", label: "댓글 유도", start: 12, end: 15, time: "12-15초", narration: picked[3].narration, onScreen: picked[3].onScreen }
    ];

    // 해시태그: 기본 3 + 카테고리 태그(최대 7개, 중복 제거)
    var tags = SHORTFORM_BASE_TAGS.slice();
    var catTags = SHORTFORM_CAT_TAGS[cat] || SHORTFORM_DEFAULT_TAGS.slice();
    for (var i = 0; i < catTags.length && tags.length < 7; i++) {
      if (tags.indexOf(catTags[i]) < 0) tags.push(catTags[i]);
    }
    var hashtagLine = tags.join(" ");

    var raceLabel = race === "unknown" ? "결과 공개"
      : race === "tie" ? "완벽한 반반"
      : race === "close" ? "초박빙" : lead + " 우세";

    var caption = "“" + q + "”\n" +
      (y === null ? "당신의 선택은? YES 아니면 NO." : "결과: YES " + y + "% · NO " + n + "% · " + raceLabel) + "\n" +
      hashtagLine;

    var fullLines = [];
    for (var bi = 0; bi < beats.length; bi++) {
      fullLines.push("[" + beats[bi].time + " · " + beats[bi].label + "]");
      fullLines.push("나레이션: " + beats[bi].narration);
      fullLines.push("자막: " + beats[bi].onScreen);
      if (bi < beats.length - 1) fullLines.push("");
    }
    var fullText = "주제: " + TOPIC_TITLE + "\n질문: " + q + "\n\n" + fullLines.join("\n");

    return deepFreeze({
      totalSec: SHORTFORM_TOTAL_SEC,
      topic: TOPIC_TITLE,
      title: q,
      beats: beats,
      caption: caption,
      hashtags: tags,
      hashtagLine: hashtagLine,
      fullText: fullText,
      meta: {
        yesPct: y,
        noPct: n,
        diff: d,
        race: race,
        raceLabel: raceLabel,
        lead: lead,
        cat: cat,
        variant: seed % 9973
      }
    });
  }

  /* ──────────────────────────────────────────────────────────
   * 공개 API (deepFreeze)
   * ────────────────────────────────────────────────────────── */
  var API = {
    version: VERSION,
    // 1. 오프라인 QR
    generateQrSvg: generateQrSvg,
    generateQrMatrix: buildQrMatrix,
    qrCapacity: qrCapacity,
    // 2. 임베드
    buildEmbedSnippet: buildEmbedSnippet,
    buildEmbedUrl: buildEmbedUrl,
    // 3. 숏폼 15초 대본
    buildShortformScript: buildShortformScript,

    constants: {
      BASE_URL: BASE_URL,
      TOPIC_TITLE: TOPIC_TITLE,
      QR_ECC_LEVELS: QR_ECC_LEVELS.slice(),
      QR_MAX_VERSION: QR_MAX_VERSION,
      QR_DEFAULT_ECC: QR_DEFAULT_ECC,
      QR_DEFAULT_DARK: QR_DEFAULT_DARK,
      QR_DEFAULT_LIGHT: QR_DEFAULT_LIGHT,
      QR_DEFAULT_MARGIN: QR_DEFAULT_MARGIN,
      EMBED_DEFAULT_WIDTH: EMBED_DEFAULT_WIDTH,
      EMBED_DEFAULT_HEIGHT: EMBED_DEFAULT_HEIGHT,
      SHORTFORM_TOTAL_SEC: SHORTFORM_TOTAL_SEC,
      SHORTFORM_CLOSE_MIN: SHORTFORM_CLOSE_MIN,
      SHORTFORM_CLOSE_MAX: SHORTFORM_CLOSE_MAX,
      SHORTFORM_BASE_TAGS: SHORTFORM_BASE_TAGS.slice(),
      SHORTFORM_CAT_TAGS: SHORTFORM_CAT_TAGS
    },

    // 내부 헬퍼 노출 (테스트·재사용용)
    helpers: {
      deepFreeze: deepFreeze,
      escapeHtml: escapeHtml,
      utf8Bytes: utf8Bytes,
      hashString: hashString,
      qrMaskBit: qrMaskBit,
      qrFormatBits: qrFormatBits,
      qrPenalty: qrPenalty,
      rsGenerator: rsGenerator,
      rsRemainder: rsRemainder,
      totalDataCodewords: totalDataCodewords
    }
  };

  return deepFreeze(API);
});
