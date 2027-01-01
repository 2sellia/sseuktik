/* r77.0 (2027-01-01) — 글로벌 클린 에디션 1단계: 저작권 0% 안전본 카드 스킨 27종 (MYTHIC · 900코인) 런타임 병합 로더
 *   · 컬렉션: 한류 K-컬처 8종 / 세계 랜드마크 8종 / 아시아 야경 2탄 4종 / 국적별 큐트 동물 4종 / 유럽·중동 랜드마크 3종
 *   · app.css / shop-data.js / art-data.js 무수정. index.html 의 cute-items-apply.js 다음 줄(메인 인라인 <script> 앞)에
 *       <script src="global-items-apply.js"></script>
 *   · 카탈로그 id = manifest id(kr_* / gl_* / as_* / cw_* / em_*) · clsId = hq_+id(skin-hq_* 공용 규칙 상속) · shop_prices item_id = skins:<id>.
 *   · 법적 주의 원본(남산타워 · 에펠 야간 · 도쿄타워 · 콜로세움 · 오페라하우스 · 마리나베이 · 부르즈칼리프 · 에펠 배경 베레모 원본)은 한 건도 포함하지 않는다.
 *   · 생성기: /workspace/sseuk-r77-prep/build_r77_clean.py — safe-replaced·eu-me manifest 가 추가되면 재실행만으로 병합된다.
 */
(function () {
  "use strict";
  var A = window.SSEUK_ART_DATA, S = window.SSEUK_SHOP_DATA;
  if (!A || !S) { try { console.warn("[global-apply] SSEUK_ART_DATA / SSEUK_SHOP_DATA 가 없습니다. art-data.js · shop-data.js 다음에 넣어 주세요."); } catch (e) {} return; }
  if (!A.SHOP_SHELF_DEFS || !A.SHOP_NEW || !A.SKIN_FX || !S.SHOP_SKINS) { try { console.warn("[global-apply] 슥틱 데이터 구조가 예상과 달라 중단했습니다."); } catch (e) {} return; }

  // 카드 스킨 27종 — hq:true(공유 페이로드 화이트리스트) · mythic:true(MYTHIC_SKIN_SET · 신화 마무리 효과 대상)
  var SKINS = [
    // [한류 K-컬처 · MYTHIC · 8종]
    { id: "kr_gyeongbokgung", clsId: "hq_kr_gyeongbokgung", name: "경복궁 달빛 야경", price: 900, hq: true, mythic: true, accent: "224,185,110", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_gyeongbokgung.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(224,185,110,0.30) 0%, rgba(224,185,110,0.08) 48%, #08070b 100%)", bd: "rgba(224,185,110,0.62)", sw: "0 0 18px rgba(224,185,110,0.26), inset 0 0 14px rgba(224,185,110,0.12)" },
    { id: "kr_hangang_skyline", clsId: "hq_kr_hangang_skyline", name: "한강 달빛 서울 야경", price: 900, hq: true, mythic: true, accent: "214,196,255", scrim: 0.42, lbl: "MYTHIC", img: "k_skin_hangang_skyline.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(214,196,255,0.30) 0%, rgba(214,196,255,0.08) 48%, #08070b 100%)", bd: "rgba(214,196,255,0.62)", sw: "0 0 18px rgba(214,196,255,0.26), inset 0 0 14px rgba(214,196,255,0.12)" },
    { id: "kr_celadon", clsId: "hq_kr_celadon", name: "고려청자 비취 학", price: 900, hq: true, mythic: true, accent: "143,211,182", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_celadon.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(143,211,182,0.30) 0%, rgba(143,211,182,0.08) 48%, #08070b 100%)", bd: "rgba(143,211,182,0.62)", sw: "0 0 18px rgba(143,211,182,0.26), inset 0 0 14px rgba(143,211,182,0.12)" },
    { id: "kr_hanbok", clsId: "hq_kr_hanbok", name: "왕실 곤룡포 골드", price: 900, hq: true, mythic: true, accent: "220,185,111", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_hanbok.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(220,185,111,0.30) 0%, rgba(220,185,111,0.08) 48%, #08070b 100%)", bd: "rgba(220,185,111,0.62)", sw: "0 0 18px rgba(220,185,111,0.26), inset 0 0 14px rgba(220,185,111,0.12)" },
    { id: "kr_lantern", clsId: "hq_kr_lantern", name: "청사초롱 밤거리", price: 900, hq: true, mythic: true, accent: "255,146,110", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_lantern.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,146,110,0.30) 0%, rgba(255,146,110,0.08) 48%, #08070b 100%)", bd: "rgba(255,146,110,0.62)", sw: "0 0 18px rgba(255,146,110,0.26), inset 0 0 14px rgba(255,146,110,0.12)" },
    { id: "kr_tiger", clsId: "hq_kr_tiger", name: "백호 수묵 골드", price: 900, hq: true, mythic: true, accent: "214,196,150", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_tiger.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(214,196,150,0.30) 0%, rgba(214,196,150,0.08) 48%, #08070b 100%)", bd: "rgba(214,196,150,0.62)", sw: "0 0 18px rgba(214,196,150,0.26), inset 0 0 14px rgba(214,196,150,0.12)" },
    { id: "kr_cherry_hanok", clsId: "hq_kr_cherry_hanok", name: "벚꽃 북촌 한옥", price: 900, hq: true, mythic: true, accent: "240,168,191", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_cherry_hanok.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,168,191,0.30) 0%, rgba(240,168,191,0.08) 48%, #08070b 100%)", bd: "rgba(240,168,191,0.62)", sw: "0 0 18px rgba(240,168,191,0.26), inset 0 0 14px rgba(240,168,191,0.12)" },
    { id: "kr_seoul_rain", clsId: "hq_kr_seoul_rain", name: "성수·을지로 빗방울 네온", price: 900, hq: true, mythic: true, accent: "88,224,244", scrim: 0.44, lbl: "MYTHIC", img: "k_skin_seoul_rain.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(88,224,244,0.30) 0%, rgba(88,224,244,0.08) 48%, #08070b 100%)", bd: "rgba(88,224,244,0.62)", sw: "0 0 18px rgba(88,224,244,0.26), inset 0 0 14px rgba(88,224,244,0.12)" },
    // [세계 랜드마크 · MYTHIC · 8종]
    { id: "gl_tokyo_sakura", clsId: "hq_gl_tokyo_sakura", name: "도쿄 사쿠라 미드나잇 가든", price: 900, hq: true, mythic: true, accent: "255,150,175", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_tokyo_sakura.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,150,175,0.30) 0%, rgba(255,150,175,0.08) 48%, #08070b 100%)", bd: "rgba(255,150,175,0.62)", sw: "0 0 18px rgba(255,150,175,0.26), inset 0 0 14px rgba(255,150,175,0.12)" },
    { id: "gl_fuji", clsId: "hq_gl_fuji", name: "후지산 달빛 금박", price: 900, hq: true, mythic: true, accent: "232,208,150", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_fuji.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(232,208,150,0.30) 0%, rgba(232,208,150,0.08) 48%, #08070b 100%)", bd: "rgba(232,208,150,0.62)", sw: "0 0 18px rgba(232,208,150,0.26), inset 0 0 14px rgba(232,208,150,0.12)" },
    { id: "gl_paris_artnouveau", clsId: "hq_gl_paris_artnouveau", name: "파리 벨 에포크 골드", price: 900, hq: true, mythic: true, accent: "236,196,120", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_paris_artnouveau.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(236,196,120,0.30) 0%, rgba(236,196,120,0.08) 48%, #08070b 100%)", bd: "rgba(236,196,120,0.62)", sw: "0 0 18px rgba(236,196,120,0.26), inset 0 0 14px rgba(236,196,120,0.12)" },
    { id: "gl_newyork", clsId: "hq_gl_newyork", name: "뉴욕 맨해튼 스카이라인", price: 900, hq: true, mythic: true, accent: "242,192,102", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_newyork.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(242,192,102,0.30) 0%, rgba(242,192,102,0.08) 48%, #08070b 100%)", bd: "rgba(242,192,102,0.62)", sw: "0 0 18px rgba(242,192,102,0.26), inset 0 0 14px rgba(242,192,102,0.12)" },
    { id: "gl_london", clsId: "hq_gl_london", name: "런던 빅벤 · 미드나잇 미스트", price: 900, hq: true, mythic: true, accent: "240,184,96", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_london.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,184,96,0.30) 0%, rgba(240,184,96,0.08) 48%, #08070b 100%)", bd: "rgba(240,184,96,0.62)", sw: "0 0 18px rgba(240,184,96,0.26), inset 0 0 14px rgba(240,184,96,0.12)" },
    { id: "gl_rome_aurum", clsId: "hq_gl_rome_aurum", name: "로마 월계관 아우룸 아치", price: 900, hq: true, mythic: true, accent: "229,164,85", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_rome_aurum.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(229,164,85,0.30) 0%, rgba(229,164,85,0.08) 48%, #08070b 100%)", bd: "rgba(229,164,85,0.62)", sw: "0 0 18px rgba(229,164,85,0.26), inset 0 0 14px rgba(229,164,85,0.12)" },
    { id: "gl_egypt", clsId: "hq_gl_egypt", name: "기자 피라미드 스타나이트", price: 900, hq: true, mythic: true, accent: "237,185,92", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_egypt.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(237,185,92,0.30) 0%, rgba(237,185,92,0.08) 48%, #08070b 100%)", bd: "rgba(237,185,92,0.62)", sw: "0 0 18px rgba(237,185,92,0.26), inset 0 0 14px rgba(237,185,92,0.12)" },
    { id: "gl_sydney_harbour", clsId: "hq_gl_sydney_harbour", name: "호주 하버 스타나이트", price: 900, hq: true, mythic: true, accent: "228,201,143", scrim: 0.42, lbl: "MYTHIC", img: "w_skin_gl_sydney_harbour.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(228,201,143,0.30) 0%, rgba(228,201,143,0.08) 48%, #08070b 100%)", bd: "rgba(228,201,143,0.62)", sw: "0 0 18px rgba(228,201,143,0.26), inset 0 0 14px rgba(228,201,143,0.12)" },
    // [아시아 야경 2탄 · MYTHIC · 4종]
    { id: "as_jiufen", clsId: "hq_as_jiufen", name: "지우펀 홍등 야경", price: 900, hq: true, mythic: true, accent: "255,122,88", scrim: 0.42, lbl: "MYTHIC", img: "a_skin_as_jiufen.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,122,88,0.30) 0%, rgba(255,122,88,0.08) 48%, #08070b 100%)", bd: "rgba(255,122,88,0.62)", sw: "0 0 18px rgba(255,122,88,0.26), inset 0 0 14px rgba(255,122,88,0.12)" },
    { id: "as_watarun", clsId: "hq_as_watarun", name: "왓아룬 골든 리버", price: 900, hq: true, mythic: true, accent: "232,192,120", scrim: 0.42, lbl: "MYTHIC", img: "a_skin_as_watarun.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(232,192,120,0.30) 0%, rgba(232,192,120,0.08) 48%, #08070b 100%)", bd: "rgba(232,192,120,0.62)", sw: "0 0 18px rgba(232,192,120,0.26), inset 0 0 14px rgba(232,192,120,0.12)" },
    { id: "as_emerald_skyline", clsId: "hq_as_emerald_skyline", name: "아시아 에메랄드 시티 나이트", price: 900, hq: true, mythic: true, accent: "124,212,176", scrim: 0.42, lbl: "MYTHIC", img: "a_skin_as_emerald_skyline.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(124,212,176,0.30) 0%, rgba(124,212,176,0.08) 48%, #08070b 100%)", bd: "rgba(124,212,176,0.62)", sw: "0 0 18px rgba(124,212,176,0.26), inset 0 0 14px rgba(124,212,176,0.12)" },
    { id: "as_fushimi", clsId: "hq_as_fushimi", name: "후시미이나리 달빛 도리이", price: 900, hq: true, mythic: true, accent: "226,88,74", scrim: 0.42, lbl: "MYTHIC", img: "a_skin_as_fushimi.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(226,88,74,0.30) 0%, rgba(226,88,74,0.08) 48%, #08070b 100%)", bd: "rgba(226,88,74,0.62)", sw: "0 0 18px rgba(226,88,74,0.26), inset 0 0 14px rgba(226,88,74,0.12)" },
    // [국적별 큐트 동물 · MYTHIC · 4종]
    { id: "cw_hanbok_capy", clsId: "hq_cw_hanbok_capy", name: "한복 카피바라 · 서울 달밤", price: 900, hq: true, mythic: true, accent: "232,196,120", scrim: 0.42, lbl: "MYTHIC", img: "cw_skin_hanbok_capy.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(232,196,120,0.30) 0%, rgba(232,196,120,0.08) 48%, #08070b 100%)", bd: "rgba(232,196,120,0.62)", sw: "0 0 18px rgba(232,196,120,0.26), inset 0 0 14px rgba(232,196,120,0.12)" },
    { id: "cw_onsen_capy", clsId: "hq_cw_onsen_capy", name: "온천 유자 카피바라 · 도쿄 나이트", price: 900, hq: true, mythic: true, accent: "255,150,175", scrim: 0.42, lbl: "MYTHIC", img: "cw_skin_onsen_capy.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,150,175,0.30) 0%, rgba(255,150,175,0.08) 48%, #08070b 100%)", bd: "rgba(255,150,175,0.62)", sw: "0 0 18px rgba(255,150,175,0.26), inset 0 0 14px rgba(255,150,175,0.12)" },
    { id: "cw_beret_quokka_safe", clsId: "hq_cw_beret_quokka_safe", name: "베레모 쿼카 · 파리 아르누보", price: 900, hq: true, mythic: true, accent: "226,76,88", scrim: 0.42, lbl: "MYTHIC", img: "cw_skin_beret_quokka_safe.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(226,76,88,0.30) 0%, rgba(226,76,88,0.08) 48%, #08070b 100%)", bd: "rgba(226,76,88,0.62)", sw: "0 0 18px rgba(226,76,88,0.26), inset 0 0 14px rgba(226,76,88,0.12)" },
    { id: "cw_nyc_chick", clsId: "hq_cw_nyc_chick", name: "선글라스 병아리 · 뉴욕 나이트", price: 900, hq: true, mythic: true, accent: "255,201,60", scrim: 0.42, lbl: "MYTHIC", img: "cw_skin_nyc_chick.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,201,60,0.30) 0%, rgba(255,201,60,0.08) 48%, #08070b 100%)", bd: "rgba(255,201,60,0.62)", sw: "0 0 18px rgba(255,201,60,0.26), inset 0 0 14px rgba(255,201,60,0.12)" },
    // [유럽·중동 랜드마크 · MYTHIC · 3종]
    { id: "em_santorini", clsId: "hq_em_santorini", name: "산토리니 블루돔 스타나이트", price: 900, hq: true, mythic: true, accent: "92,166,236", scrim: 0.42, lbl: "MYTHIC", img: "e_skin_em_santorini.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(92,166,236,0.30) 0%, rgba(92,166,236,0.08) 48%, #08070b 100%)", bd: "rgba(92,166,236,0.62)", sw: "0 0 18px rgba(92,166,236,0.26), inset 0 0 14px rgba(92,166,236,0.12)" },
    { id: "em_arabian_oasis", clsId: "hq_em_arabian_oasis", name: "아라비안 사막 별밤 오아시스", price: 900, hq: true, mythic: true, accent: "233,199,126", scrim: 0.42, lbl: "MYTHIC", img: "e_skin_em_arabian_oasis.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(233,199,126,0.30) 0%, rgba(233,199,126,0.08) 48%, #08070b 100%)", bd: "rgba(233,199,126,0.62)", sw: "0 0 18px rgba(233,199,126,0.26), inset 0 0 14px rgba(233,199,126,0.12)" },
    { id: "em_matterhorn", clsId: "hq_em_matterhorn", name: "스위스 마터호른 알프스 골드", price: 900, hq: true, mythic: true, accent: "176,208,240", scrim: 0.42, lbl: "MYTHIC", img: "e_skin_em_matterhorn.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(176,208,240,0.30) 0%, rgba(176,208,240,0.08) 48%, #08070b 100%)", bd: "rgba(176,208,240,0.62)", sw: "0 0 18px rgba(176,208,240,0.26), inset 0 0 14px rgba(176,208,240,0.12)" }
  ];

  // 선반 5개 — 마지막 신화(mythic) 선반(= 슥틱 큐트) 뒤에 splice → mythic → cute → kr → world → asia2 → cute_world → eu_me → hq → epic → basic
  var SHELVES = [
    { key: "kr", name: "한류 K-컬처 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["kr_gyeongbokgung", "kr_hangang_skyline", "kr_celadon", "kr_hanbok", "kr_lantern", "kr_tiger", "kr_cherry_hanok", "kr_seoul_rain"] },
    { key: "world", name: "세계 랜드마크 · MYTHIC", ico: "crown", tier: "mythic", band: "myth", ids: ["gl_tokyo_sakura", "gl_fuji", "gl_paris_artnouveau", "gl_newyork", "gl_london", "gl_rome_aurum", "gl_egypt", "gl_sydney_harbour"] },
    { key: "asia2", name: "아시아 야경 2탄 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["as_jiufen", "as_watarun", "as_emerald_skyline", "as_fushimi"] },
    { key: "cute_world", name: "국적별 큐트 동물 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["cw_hanbok_capy", "cw_onsen_capy", "cw_beret_quokka_safe", "cw_nyc_chick"] },
    { key: "eu_me", name: "유럽·중동 랜드마크 · MYTHIC", ico: "crown", tier: "mythic", band: "myth", ids: ["em_santorini", "em_arabian_oasis", "em_matterhorn"] }
  ];

  // 공유 이미지(공유 PNG · 피드 · 친구 비교) 테마 팔레트 27종 — accent 기준 c1/c2/c3 + rgba
  var SKIN_FX = {
    "kr_gyeongbokgung": { top: "#0e1320", mid: "#0b101b", c1: "#E0B96E", c2: "#987D4A", c3: "#F1E0BE", g1: "rgba(224,185,110,0.65)", g2: "rgba(152,125,74,0.55)", g3: "rgba(241,224,190,0.50)", inn: "rgba(241,224,190,0.42)" },
    "kr_hangang_skyline": { top: "#0e1320", mid: "#0b101b", c1: "#D6C4FF", c2: "#9185AD", c3: "#EDE4FF", g1: "rgba(214,196,255,0.65)", g2: "rgba(145,133,173,0.55)", g3: "rgba(237,228,255,0.50)", inn: "rgba(237,228,255,0.42)" },
    "kr_celadon": { top: "#0e1320", mid: "#0b101b", c1: "#8FD3B6", c2: "#618F7B", c3: "#CDEBDE", g1: "rgba(143,211,182,0.65)", g2: "rgba(97,143,123,0.55)", g3: "rgba(205,235,222,0.50)", inn: "rgba(205,235,222,0.42)" },
    "kr_hanbok": { top: "#0e1320", mid: "#0b101b", c1: "#DCB96F", c2: "#957D4B", c3: "#EFE0BE", g1: "rgba(220,185,111,0.65)", g2: "rgba(149,125,75,0.55)", g3: "rgba(239,224,190,0.50)", inn: "rgba(239,224,190,0.42)" },
    "kr_lantern": { top: "#0e1320", mid: "#0b101b", c1: "#FF926E", c2: "#AD634A", c3: "#FFCEBE", g1: "rgba(255,146,110,0.65)", g2: "rgba(173,99,74,0.55)", g3: "rgba(255,206,190,0.50)", inn: "rgba(255,206,190,0.42)" },
    "kr_tiger": { top: "#0e1320", mid: "#0b101b", c1: "#D6C496", c2: "#918566", c3: "#EDE4D0", g1: "rgba(214,196,150,0.65)", g2: "rgba(145,133,102,0.55)", g3: "rgba(237,228,208,0.50)", inn: "rgba(237,228,208,0.42)" },
    "kr_cherry_hanok": { top: "#0e1320", mid: "#0b101b", c1: "#F0A8BF", c2: "#A37281", c3: "#F8D8E2", g1: "rgba(240,168,191,0.65)", g2: "rgba(163,114,129,0.55)", g3: "rgba(248,216,226,0.50)", inn: "rgba(248,216,226,0.42)" },
    "kr_seoul_rain": { top: "#0e1320", mid: "#0b101b", c1: "#58E0F4", c2: "#3B98A5", c3: "#B4F1FA", g1: "rgba(88,224,244,0.65)", g2: "rgba(59,152,165,0.55)", g3: "rgba(180,241,250,0.50)", inn: "rgba(180,241,250,0.42)" },
    "gl_tokyo_sakura": { top: "#0e1320", mid: "#0b101b", c1: "#FF96AF", c2: "#AD6677", c3: "#FFD0DB", g1: "rgba(255,150,175,0.65)", g2: "rgba(173,102,119,0.55)", g3: "rgba(255,208,219,0.50)", inn: "rgba(255,208,219,0.42)" },
    "gl_fuji": { top: "#0e1320", mid: "#0b101b", c1: "#E8D096", c2: "#9D8D66", c3: "#F5EAD0", g1: "rgba(232,208,150,0.65)", g2: "rgba(157,141,102,0.55)", g3: "rgba(245,234,208,0.50)", inn: "rgba(245,234,208,0.42)" },
    "gl_paris_artnouveau": { top: "#0e1320", mid: "#0b101b", c1: "#ECC478", c2: "#A08551", c3: "#F6E4C2", g1: "rgba(236,196,120,0.65)", g2: "rgba(160,133,81,0.55)", g3: "rgba(246,228,194,0.50)", inn: "rgba(246,228,194,0.42)" },
    "gl_newyork": { top: "#0e1320", mid: "#0b101b", c1: "#F2C066", c2: "#A48245", c3: "#F9E3BA", g1: "rgba(242,192,102,0.65)", g2: "rgba(164,130,69,0.55)", g3: "rgba(249,227,186,0.50)", inn: "rgba(249,227,186,0.42)" },
    "gl_london": { top: "#0e1320", mid: "#0b101b", c1: "#F0B860", c2: "#A37D41", c3: "#F8DFB7", g1: "rgba(240,184,96,0.65)", g2: "rgba(163,125,65,0.55)", g3: "rgba(248,223,183,0.50)", inn: "rgba(248,223,183,0.42)" },
    "gl_rome_aurum": { top: "#0e1320", mid: "#0b101b", c1: "#E5A455", c2: "#9B6F39", c3: "#F3D6B3", g1: "rgba(229,164,85,0.65)", g2: "rgba(155,111,57,0.55)", g3: "rgba(243,214,179,0.50)", inn: "rgba(243,214,179,0.42)" },
    "gl_egypt": { top: "#0e1320", mid: "#0b101b", c1: "#EDB95C", c2: "#A17D3E", c3: "#F7E0B6", g1: "rgba(237,185,92,0.65)", g2: "rgba(161,125,62,0.55)", g3: "rgba(247,224,182,0.50)", inn: "rgba(247,224,182,0.42)" },
    "gl_sydney_harbour": { top: "#0e1320", mid: "#0b101b", c1: "#E4C98F", c2: "#9B8861", c3: "#F3E7CD", g1: "rgba(228,201,143,0.65)", g2: "rgba(155,136,97,0.55)", g3: "rgba(243,231,205,0.50)", inn: "rgba(243,231,205,0.42)" },
    "as_jiufen": { top: "#0e1320", mid: "#0b101b", c1: "#FF7A58", c2: "#AD523B", c3: "#FFC3B4", g1: "rgba(255,122,88,0.65)", g2: "rgba(173,82,59,0.55)", g3: "rgba(255,195,180,0.50)", inn: "rgba(255,195,180,0.42)" },
    "as_watarun": { top: "#0e1320", mid: "#0b101b", c1: "#E8C078", c2: "#9D8251", c3: "#F5E3C2", g1: "rgba(232,192,120,0.65)", g2: "rgba(157,130,81,0.55)", g3: "rgba(245,227,194,0.50)", inn: "rgba(245,227,194,0.42)" },
    "as_emerald_skyline": { top: "#0e1320", mid: "#0b101b", c1: "#7CD4B0", c2: "#549077", c3: "#C4ECDB", g1: "rgba(124,212,176,0.65)", g2: "rgba(84,144,119,0.55)", g3: "rgba(196,236,219,0.50)", inn: "rgba(196,236,219,0.42)" },
    "as_fushimi": { top: "#0e1320", mid: "#0b101b", c1: "#E2584A", c2: "#993B32", c3: "#F2B4AE", g1: "rgba(226,88,74,0.65)", g2: "rgba(153,59,50,0.55)", g3: "rgba(242,180,174,0.50)", inn: "rgba(242,180,174,0.42)" },
    "cw_hanbok_capy": { top: "#0e1320", mid: "#0b101b", c1: "#E8C478", c2: "#9D8551", c3: "#F5E4C2", g1: "rgba(232,196,120,0.65)", g2: "rgba(157,133,81,0.55)", g3: "rgba(245,228,194,0.50)", inn: "rgba(245,228,194,0.42)" },
    "cw_onsen_capy": { top: "#0e1320", mid: "#0b101b", c1: "#FF96AF", c2: "#AD6677", c3: "#FFD0DB", g1: "rgba(255,150,175,0.65)", g2: "rgba(173,102,119,0.55)", g3: "rgba(255,208,219,0.50)", inn: "rgba(255,208,219,0.42)" },
    "cw_beret_quokka_safe": { top: "#0e1320", mid: "#0b101b", c1: "#E24C58", c2: "#99333B", c3: "#F2AEB4", g1: "rgba(226,76,88,0.65)", g2: "rgba(153,51,59,0.55)", g3: "rgba(242,174,180,0.50)", inn: "rgba(242,174,180,0.42)" },
    "cw_nyc_chick": { top: "#0e1320", mid: "#0b101b", c1: "#FFC93C", c2: "#AD8828", c3: "#FFE7A7", g1: "rgba(255,201,60,0.65)", g2: "rgba(173,136,40,0.55)", g3: "rgba(255,231,167,0.50)", inn: "rgba(255,231,167,0.42)" },
    "em_santorini": { top: "#0e1320", mid: "#0b101b", c1: "#5CA6EC", c2: "#3E70A0", c3: "#B6D7F6", g1: "rgba(92,166,236,0.65)", g2: "rgba(62,112,160,0.55)", g3: "rgba(182,215,246,0.50)", inn: "rgba(182,215,246,0.42)" },
    "em_arabian_oasis": { top: "#0e1320", mid: "#0b101b", c1: "#E9C77E", c2: "#9E8755", c3: "#F5E6C5", g1: "rgba(233,199,126,0.65)", g2: "rgba(158,135,85,0.55)", g3: "rgba(245,230,197,0.50)", inn: "rgba(245,230,197,0.42)" },
    "em_matterhorn": { top: "#0e1320", mid: "#0b101b", c1: "#B0D0F0", c2: "#778DA3", c3: "#DBEAF8", g1: "rgba(176,208,240,0.65)", g2: "rgba(119,141,163,0.55)", g3: "rgba(219,234,248,0.50)", inn: "rgba(219,234,248,0.42)" }
  };

  if (S.SHOP_SKINS.some(function (x) { return x && x.id === SKINS[0].id; })) return; // 이미 적용됨(재실행 안전)

  // 1) 카드 스킨 push
  SKINS.forEach(function (x) { S.SHOP_SKINS.push(x); });
  // 2) 선반 splice (기존 선반 key 와 겹치면 건너뜀)
  var arr = A.SHOP_SHELF_DEFS.skins;
  if (Array.isArray(arr)) {
    var at = 0;
    for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].tier === "mythic") at = i + 1; }
    SHELVES.forEach(function (sh) { if (!arr.some(function (x) { return x && x.key === sh.key; })) arr.splice(at++, 0, sh); });
  }
  // 3) NEW 배지
  if (Array.isArray(A.SHOP_NEW.skins)) A.SHOP_NEW.skins = A.SHOP_NEW.skins.concat(SKINS.map(function (x) { return x.id; }));
  // 4) 공유 이미지 색 팔레트 merge
  Object.keys(SKIN_FX).forEach(function (id) { A.SKIN_FX[id] = SKIN_FX[id]; });
  // 5) 오프스크린 자동 정지 — 뷰포트 밖(±160px)인 우리 스킨 카드/타일은 data-fx-off="1" 로 3층 FX(.skin-sheen + ::before + ::after)와 카드 아우라를 정지.
  //    IntersectionObserver 1개 + MutationObserver(추가 노드·class 변경만 스캔) · 폴링/타이머 루프 0 · 실패해도 앱 무영향.
  (function () {
    try {
      if (typeof window.IntersectionObserver !== "function") return;
      var RE = /(?:^|\s)skin-hq_(?:kr|gl|as|cw|em)_[a-z0-9_]+/;
      var seen = typeof WeakSet === "function" ? new WeakSet() : null;
      var io = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) {
          var e = ents[i];
          try { if (e.isIntersecting) e.target.removeAttribute("data-fx-off"); else e.target.setAttribute("data-fx-off", "1"); } catch (_) {}
        }
      }, { root: null, rootMargin: "160px 0px 160px 0px", threshold: 0.01 });
      function isOur(el) { return !!(el && el.nodeType === 1 && typeof el.className === "string" && RE.test(el.className)); }
      function add(el) {
        if (!isOur(el)) return;
        if (seen) { if (seen.has(el)) return; seen.add(el); }
        else { if (el.getAttribute("data-fx-seen") === "1") return; el.setAttribute("data-fx-seen", "1"); }
        el.setAttribute("data-fx-off", "1");
        io.observe(el);
      }
      function scan(root) {
        if (!root || root.nodeType !== 1) return;
        if (isOur(root)) add(root);
        if (!root.querySelectorAll) return;
        var list = root.querySelectorAll('[class*="skin-hq_"]');
        for (var i = 0; i < list.length; i++) add(list[i]);
      }
      function boot() {
        scan(document.body || document.documentElement);
        if (typeof window.MutationObserver !== "function") return;
        new MutationObserver(function (recs) {
          for (var i = 0; i < recs.length; i++) {
            var r = recs[i];
            if (r.type === "attributes") { add(r.target); continue; }
            var ns = r.addedNodes || [];
            for (var j = 0; j < ns.length; j++) if (ns[j].nodeType === 1) scan(ns[j]);
          }
        }).observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      }
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
      try { window.SSEUK_GLOBAL_FX = { offAttr: "data-fx-off", rootMargin: 160 }; } catch (_) {}
    } catch (e) {}
  })();

  try { window.SSEUK_GLOBAL_APPLIED = true; window.SSEUK_GLOBAL_CLEAN = { version: "r77.0", count: SKINS.length, ids: SKINS.map(function (x) { return x.id; }) }; } catch (e) {}
})();
