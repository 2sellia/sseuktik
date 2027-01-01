/* r76.15 (2027-01-01) — 민경님 큐트 44종(11동물 × 4카테고리) 신화급 적용본.
 *   원본 팩(r76.13a 스냅샷 · tier "sig" / 250코인)을 r76.8 신화 정가 표준으로 변환:
 *   카드스킨 11종 price 900 · mythic:true · lbl MYTHIC / 캐릭터·테두리·도장 33종 price 700 · 도장 lbl MYTHIC
 *   선반 4개: name "슥틱 큐트 · MYTHIC" · key "cute" · tier "mythic" · band "myth"(r76.12 신화 크레스트·그라데이션 타이틀·딥골드 배지)
 *   선반 위치: 각 카테고리 기존 신화(mythic) 선반 바로 뒤. 그 외 원본 로직·데이터 변경 0.
 */
/*!
 * cute-items-apply.js — (선택) 슥틱 큐트 44종을 "런타임에" 데이터에 병합하는 로더
 *   · art-data.js / shop-data.js 를 한 줄도 고치지 않고 붙이기만 하면 됩니다.
 *   · index.html 에서 외부 스크립트가 끝난 직후(viral-kit.js 다음 줄), 메인 인라인 <script> 보다 "앞"에 추가:
 *       <script src="cute-items-apply.js"></script>
 *   · SSEUK_ART_DATA / SSEUK_SHOP_DATA 는 Object.freeze 라서 겉껍데기는 못 바꾸지만,
 *     그 안의 배열/하위 객체(AV_IMG, SHOP_SKINS ...)는 문제없이 추가됩니다.
 *   · CSS(cute-items.css)와 skins/ 44개 파일은 따로 필요합니다.
 *   · cute-items-patch.js 로 직접 붙여넣었다면 이 파일은 넣지 마세요(중복).
 */
(function () {
  "use strict";
  var A = window.SSEUK_ART_DATA, S = window.SSEUK_SHOP_DATA;
  if (!A || !S) { try { console.warn("[cute-apply] SSEUK_ART_DATA / SSEUK_SHOP_DATA 가 없습니다. art-data.js · shop-data.js 다음에 넣어 주세요."); } catch (e) {} return; }
  if (!A.AV_IMG || !A.SHOP_SHELF_DEFS || !A.SHOP_NEW || !A.SKIN_FX || !S.SHOP_SKINS || !S.SHOP_AVATARS || !S.SHOP_FRAMES || !S.SHOP_STAMPS) { try { console.warn("[cute-apply] 슥틱 데이터 구조가 예상과 달라 중단했습니다."); } catch (e) {} return; }
  if (S.SHOP_SKINS.some(function (x) { return x.id === "hq_cute_skin_chick"; })) return; // 이미 적용됨

  var SKINS = [
    { id: "hq_cute_skin_chick", name: "새싹 병아리 미드나잇", price: 900, hq: true, mythic: true, accent: "255,226,138", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_chick.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,226,138,0.30) 0%, rgba(255,226,138,0.08) 48%, #08070b 100%)", bd: "rgba(255,226,138,0.62)", sw: "0 0 18px rgba(255,226,138,0.28), inset 0 0 14px rgba(255,226,138,0.12)" },
    { id: "hq_cute_skin_capybara", name: "귤 카피바라 미드나잇", price: 900, hq: true, mythic: true, accent: "255,186,138", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_capybara.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,186,138,0.30) 0%, rgba(255,186,138,0.08) 48%, #08070b 100%)", bd: "rgba(255,186,138,0.62)", sw: "0 0 18px rgba(255,186,138,0.28), inset 0 0 14px rgba(255,186,138,0.12)" },
    { id: "hq_cute_skin_duck", name: "오동통 오리 미드나잇", price: 900, hq: true, mythic: true, accent: "140,216,255", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_duck.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(140,216,255,0.30) 0%, rgba(140,216,255,0.08) 48%, #08070b 100%)", bd: "rgba(140,216,255,0.62)", sw: "0 0 18px rgba(140,216,255,0.28), inset 0 0 14px rgba(140,216,255,0.12)" },
    { id: "hq_cute_skin_penguin", name: "목도리 펭귄 미드나잇", price: 900, hq: true, mythic: true, accent: "176,204,255", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_penguin.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(176,204,255,0.30) 0%, rgba(176,204,255,0.08) 48%, #08070b 100%)", bd: "rgba(176,204,255,0.62)", sw: "0 0 18px rgba(176,204,255,0.28), inset 0 0 14px rgba(176,204,255,0.12)" },
    { id: "hq_cute_skin_hippo", name: "연꽃 하마 미드나잇", price: 900, hq: true, mythic: true, accent: "204,174,255", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_hippo.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(204,174,255,0.30) 0%, rgba(204,174,255,0.08) 48%, #08070b 100%)", bd: "rgba(204,174,255,0.62)", sw: "0 0 18px rgba(204,174,255,0.28), inset 0 0 14px rgba(204,174,255,0.12)" },
    { id: "hq_cute_skin_cat", name: "두 냥이 미드나잇", price: 900, hq: true, mythic: true, accent: "255,168,196", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_cat.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,168,196,0.30) 0%, rgba(255,168,196,0.08) 48%, #08070b 100%)", bd: "rgba(255,168,196,0.62)", sw: "0 0 18px rgba(255,168,196,0.28), inset 0 0 14px rgba(255,168,196,0.12)" },
    { id: "hq_cute_skin_dog", name: "반다나 강아지 미드나잇", price: 900, hq: true, mythic: true, accent: "255,216,150", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_dog.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,216,150,0.30) 0%, rgba(255,216,150,0.08) 48%, #08070b 100%)", bd: "rgba(255,216,150,0.62)", sw: "0 0 18px rgba(255,216,150,0.28), inset 0 0 14px rgba(255,216,150,0.12)" },
    { id: "hq_cute_skin_bunny", name: "꽃토끼 미드나잇", price: 900, hq: true, mythic: true, accent: "255,186,214", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_bunny.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,186,214,0.30) 0%, rgba(255,186,214,0.08) 48%, #08070b 100%)", bd: "rgba(255,186,214,0.62)", sw: "0 0 18px rgba(255,186,214,0.28), inset 0 0 14px rgba(255,186,214,0.12)" },
    { id: "hq_cute_skin_otter", name: "조개 수달 미드나잇", price: 900, hq: true, mythic: true, accent: "127,216,240", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_otter.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(127,216,240,0.30) 0%, rgba(127,216,240,0.08) 48%, #08070b 100%)", bd: "rgba(127,216,240,0.62)", sw: "0 0 18px rgba(127,216,240,0.28), inset 0 0 14px rgba(127,216,240,0.12)" },
    { id: "hq_cute_skin_hamster", name: "해바라기 햄스터 미드나잇", price: 900, hq: true, mythic: true, accent: "255,210,138", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_hamster.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,210,138,0.30) 0%, rgba(255,210,138,0.08) 48%, #08070b 100%)", bd: "rgba(255,210,138,0.62)", sw: "0 0 18px rgba(255,210,138,0.28), inset 0 0 14px rgba(255,210,138,0.12)" },
    { id: "hq_cute_skin_quokka", name: "웃는 쿼카 미드나잇", price: 900, hq: true, mythic: true, accent: "157,224,168", scrim: 0.30, lbl: "MYTHIC", img: "cute_skin_quokka.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(157,224,168,0.30) 0%, rgba(157,224,168,0.08) 48%, #08070b 100%)", bd: "rgba(157,224,168,0.62)", sw: "0 0 18px rgba(157,224,168,0.28), inset 0 0 14px rgba(157,224,168,0.12)" }

  ];
  var AVATARS = [
    { id: "cute_av_chick", name: "새싹 병아리", price: 700 },
    { id: "cute_av_capybara", name: "귤 카피바라", price: 700 },
    { id: "cute_av_duck", name: "오동통 오리", price: 700 },
    { id: "cute_av_penguin", name: "목도리 펭귄", price: 700 },
    { id: "cute_av_hippo", name: "연꽃 하마", price: 700 },
    { id: "cute_av_cat", name: "두 냥이", price: 700 },
    { id: "cute_av_dog", name: "반다나 강아지", price: 700 },
    { id: "cute_av_bunny", name: "꽃토끼", price: 700 },
    { id: "cute_av_otter", name: "조개 수달", price: 700 },
    { id: "cute_av_hamster", name: "해바라기 햄스터", price: 700 },
    { id: "cute_av_quokka", name: "웃는 쿼카", price: 700 }

  ];
  var AV_IMG = {
    cute_av_chick: { accent: "255,226,138", file: "cute_av_chick.webp" },
    cute_av_capybara: { accent: "255,186,138", file: "cute_av_capybara.webp" },
    cute_av_duck: { accent: "140,216,255", file: "cute_av_duck.webp" },
    cute_av_penguin: { accent: "176,204,255", file: "cute_av_penguin.webp" },
    cute_av_hippo: { accent: "204,174,255", file: "cute_av_hippo.webp" },
    cute_av_cat: { accent: "255,168,196", file: "cute_av_cat.webp" },
    cute_av_dog: { accent: "255,216,150", file: "cute_av_dog.webp" },
    cute_av_bunny: { accent: "255,186,214", file: "cute_av_bunny.webp" },
    cute_av_otter: { accent: "127,216,240", file: "cute_av_otter.webp" },
    cute_av_hamster: { accent: "255,210,138", file: "cute_av_hamster.webp" },
    cute_av_quokka: { accent: "157,224,168", file: "cute_av_quokka.webp" }

  };
  var FRAMES = [
    { id: "cute_frame_chick", name: "새싹 리본 크림 링", price: 700, cls: "frame-cute_frame_chick", img: true, rimg: 2.096 },
    { id: "cute_frame_capybara", name: "귤과 타월 카피바라 링", price: 700, cls: "frame-cute_frame_capybara", img: true, rimg: 1.927 },
    { id: "cute_frame_duck", name: "블루 리본 워터드롭 링", price: 700, cls: "frame-cute_frame_duck", img: true, rimg: 2.049 },
    { id: "cute_frame_penguin", name: "스노우 크리스털 리본 링", price: 700, cls: "frame-cute_frame_penguin", img: true, rimg: 2.058 },
    { id: "cute_frame_hippo", name: "라일락 버블 크림 링", price: 700, cls: "frame-cute_frame_hippo", img: true, rimg: 2.119 },
    { id: "cute_frame_cat", name: "캣이어 캐럿 하트 링", price: 700, cls: "frame-cute_frame_cat", img: true, rimg: 2.203 },
    { id: "cute_frame_dog", name: "골든 보우 본 하트 링", price: 700, cls: "frame-cute_frame_dog", img: true, rimg: 1.560 },
    { id: "cute_frame_bunny", name: "사쿠라 리본 버니 링", price: 700, cls: "frame-cute_frame_bunny", img: true, rimg: 2.033 },
    { id: "cute_frame_otter", name: "브론즈 셸 웨이브 링", price: 700, cls: "frame-cute_frame_otter", img: true, rimg: 2.227 },
    { id: "cute_frame_hamster", name: "해바라기씨 크림 링", price: 700, cls: "frame-cute_frame_hamster", img: true, rimg: 2.217 },
    { id: "cute_frame_quokka", name: "들꽃 화환 포레스트 링", price: 700, cls: "frame-cute_frame_quokka", img: true, rimg: 2.037 }

  ];
  var STAMPS = [
    { id: "cute_stamp_chick", name: "새싹 병아리 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 604.16, r: 200.19, wf: 0.94, accent: "255,226,138" },
    { id: "cute_stamp_capybara", name: "귤 카피바라 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 614.4, r: 216.06, wf: 0.94, accent: "255,186,138" },
    { id: "cute_stamp_duck", name: "오동통 오리 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 645.12, r: 194.56, wf: 0.94, accent: "140,216,255" },
    { id: "cute_stamp_penguin", name: "목도리 펭귄 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 600.06, r: 211.97, wf: 0.94, accent: "176,204,255" },
    { id: "cute_stamp_hippo", name: "연꽃 하마 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 616.45, r: 220.16, wf: 0.94, accent: "204,174,255" },
    { id: "cute_stamp_cat", name: "두 냥이 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 604.16, r: 196.1, wf: 0.94, accent: "255,168,196" },
    { id: "cute_stamp_dog", name: "반다나 강아지 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 608.26, r: 207.87, wf: 0.94, accent: "255,216,150" },
    { id: "cute_stamp_bunny", name: "꽃토끼 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 574.46, r: 196.1, wf: 0.94, accent: "255,186,214" },
    { id: "cute_stamp_otter", name: "조개 수달 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 623.62, r: 251.9, wf: 0.94, accent: "127,216,240" },
    { id: "cute_stamp_hamster", name: "해바라기 햄스터 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 583.68, r: 211.97, wf: 0.94, accent: "255,210,138" },
    { id: "cute_stamp_quokka", name: "웃는 쿼카 발바닥 실", price: 700, lbl: "MYTHIC", img: true, cx: 509.95, cy: 600.06, r: 200.19, wf: 0.94, accent: "157,224,168" }

  ];
  var SHELVES = {
    skins: [
      { key: "cute", name: "슥틱 큐트 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["hq_cute_skin_chick", "hq_cute_skin_capybara", "hq_cute_skin_duck", "hq_cute_skin_penguin", "hq_cute_skin_hippo", "hq_cute_skin_cat", "hq_cute_skin_dog", "hq_cute_skin_bunny", "hq_cute_skin_otter", "hq_cute_skin_hamster", "hq_cute_skin_quokka"] }

    ],
    chars: [
      { key: "cute", name: "슥틱 큐트 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["cute_av_chick", "cute_av_capybara", "cute_av_duck", "cute_av_penguin", "cute_av_hippo", "cute_av_cat", "cute_av_dog", "cute_av_bunny", "cute_av_otter", "cute_av_hamster", "cute_av_quokka"] }

    ],
    frames: [
      { key: "cute", name: "슥틱 큐트 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["cute_frame_chick", "cute_frame_capybara", "cute_frame_duck", "cute_frame_penguin", "cute_frame_hippo", "cute_frame_cat", "cute_frame_dog", "cute_frame_bunny", "cute_frame_otter", "cute_frame_hamster", "cute_frame_quokka"] }

    ],
    stamps: [
      { key: "cute", name: "슥틱 큐트 · MYTHIC", ico: "sparkles", tier: "mythic", band: "myth", ids: ["cute_stamp_chick", "cute_stamp_capybara", "cute_stamp_duck", "cute_stamp_penguin", "cute_stamp_hippo", "cute_stamp_cat", "cute_stamp_dog", "cute_stamp_bunny", "cute_stamp_otter", "cute_stamp_hamster", "cute_stamp_quokka"] }

    ]
  };
  var SHOP_NEW = {
    skins: ["hq_cute_skin_chick", "hq_cute_skin_capybara", "hq_cute_skin_duck", "hq_cute_skin_penguin", "hq_cute_skin_hippo", "hq_cute_skin_cat", "hq_cute_skin_dog", "hq_cute_skin_bunny", "hq_cute_skin_otter", "hq_cute_skin_hamster", "hq_cute_skin_quokka"],
    avatars: ["cute_av_chick", "cute_av_capybara", "cute_av_duck", "cute_av_penguin", "cute_av_hippo", "cute_av_cat", "cute_av_dog", "cute_av_bunny", "cute_av_otter", "cute_av_hamster", "cute_av_quokka"],
    frames: ["cute_frame_chick", "cute_frame_capybara", "cute_frame_duck", "cute_frame_penguin", "cute_frame_hippo", "cute_frame_cat", "cute_frame_dog", "cute_frame_bunny", "cute_frame_otter", "cute_frame_hamster", "cute_frame_quokka"],
    stamps: ["cute_stamp_chick", "cute_stamp_capybara", "cute_stamp_duck", "cute_stamp_penguin", "cute_stamp_hippo", "cute_stamp_cat", "cute_stamp_dog", "cute_stamp_bunny", "cute_stamp_otter", "cute_stamp_hamster", "cute_stamp_quokka"]
  };
  var SKIN_FX = {
    "hq_cute_skin_chick":     { top: "#0e1320", mid: "#0b101b", c1: "#ffe28a", c2: "#b29e61", c3: "#ffefbf", g1: "rgba(255,226,138,0.65)", g2: "rgba(178,158,97,0.55)", g3: "rgba(255,239,191,0.50)", inn: "rgba(255,239,191,0.42)" },
    "hq_cute_skin_capybara":     { top: "#0e1320", mid: "#0b101b", c1: "#ffba8a", c2: "#b28261", c3: "#ffd9bf", g1: "rgba(255,186,138,0.65)", g2: "rgba(178,130,97,0.55)", g3: "rgba(255,217,191,0.50)", inn: "rgba(255,217,191,0.42)" },
    "hq_cute_skin_duck":     { top: "#0e1320", mid: "#0b101b", c1: "#8cd8ff", c2: "#6297b2", c3: "#c0eaff", g1: "rgba(140,216,255,0.65)", g2: "rgba(98,151,178,0.55)", g3: "rgba(192,234,255,0.50)", inn: "rgba(192,234,255,0.42)" },
    "hq_cute_skin_penguin":     { top: "#0e1320", mid: "#0b101b", c1: "#b0ccff", c2: "#7b8fb2", c3: "#d4e3ff", g1: "rgba(176,204,255,0.65)", g2: "rgba(123,143,178,0.55)", g3: "rgba(212,227,255,0.50)", inn: "rgba(212,227,255,0.42)" },
    "hq_cute_skin_hippo":     { top: "#0e1320", mid: "#0b101b", c1: "#ccaeff", c2: "#8f7ab2", c3: "#e3d2ff", g1: "rgba(204,174,255,0.65)", g2: "rgba(143,122,178,0.55)", g3: "rgba(227,210,255,0.50)", inn: "rgba(227,210,255,0.42)" },
    "hq_cute_skin_cat":     { top: "#0e1320", mid: "#0b101b", c1: "#ffa8c4", c2: "#b27689", c3: "#ffcfdf", g1: "rgba(255,168,196,0.65)", g2: "rgba(178,118,137,0.55)", g3: "rgba(255,207,223,0.50)", inn: "rgba(255,207,223,0.42)" },
    "hq_cute_skin_dog":     { top: "#0e1320", mid: "#0b101b", c1: "#ffd896", c2: "#b29769", c3: "#ffeac5", g1: "rgba(255,216,150,0.65)", g2: "rgba(178,151,105,0.55)", g3: "rgba(255,234,197,0.50)", inn: "rgba(255,234,197,0.42)" },
    "hq_cute_skin_bunny":     { top: "#0e1320", mid: "#0b101b", c1: "#ffbad6", c2: "#b28296", c3: "#ffd9e8", g1: "rgba(255,186,214,0.65)", g2: "rgba(178,130,150,0.55)", g3: "rgba(255,217,232,0.50)", inn: "rgba(255,217,232,0.42)" },
    "hq_cute_skin_otter":     { top: "#0e1320", mid: "#0b101b", c1: "#7fd8f0", c2: "#5997a8", c3: "#b9eaf7", g1: "rgba(127,216,240,0.65)", g2: "rgba(89,151,168,0.55)", g3: "rgba(185,234,247,0.50)", inn: "rgba(185,234,247,0.42)" },
    "hq_cute_skin_hamster":     { top: "#0e1320", mid: "#0b101b", c1: "#ffd28a", c2: "#b29361", c3: "#ffe6bf", g1: "rgba(255,210,138,0.65)", g2: "rgba(178,147,97,0.55)", g3: "rgba(255,230,191,0.50)", inn: "rgba(255,230,191,0.42)" },
    "hq_cute_skin_quokka":     { top: "#0e1320", mid: "#0b101b", c1: "#9de0a8", c2: "#6e9d76", c3: "#c9eecf", g1: "rgba(157,224,168,0.65)", g2: "rgba(110,157,118,0.55)", g3: "rgba(201,238,207,0.50)", inn: "rgba(201,238,207,0.42)" }

  };

  // 1) 캐릭터: AV_IMG 객체 + SHOP_AVATARS 배열
  Object.keys(AV_IMG).forEach(function (id) { A.AV_IMG[id] = AV_IMG[id]; });
  AVATARS.forEach(function (a) { S.SHOP_AVATARS.push(a); });
  // 2) 스킨·테두리·도장
  SKINS.forEach(function (x) { S.SHOP_SKINS.push(x); });
  FRAMES.forEach(function (x) { S.SHOP_FRAMES.push(x); });
  STAMPS.forEach(function (x) { S.SHOP_STAMPS.push(x); });
  // 3) 상점 선반(r76.15: 슥틱 큐트 11종 · tier mythic · band myth) — 기존 신화 선반 바로 뒤에 배치
  ["skins", "chars", "frames", "stamps"].forEach(function (cat) {
    var arr = A.SHOP_SHELF_DEFS[cat];
    if (!Array.isArray(arr) || !SHELVES[cat]) return;
    var at = 0;
    for (var i = 0; i < arr.length; i++) { if (arr[i].tier === "mythic") { at = i + 1; break; } }
    SHELVES[cat].forEach(function (sh) { arr.splice(at++, 0, sh); });
  });
  // 4) NEW 배지(선택) — 싫으면 이 블록만 지우세요
  ["skins", "avatars", "frames", "stamps"].forEach(function (cat) {
    if (Array.isArray(A.SHOP_NEW[cat]) && SHOP_NEW[cat]) A.SHOP_NEW[cat] = A.SHOP_NEW[cat].concat(SHOP_NEW[cat]);
  });
  // 5) 공유 이미지 색 팔레트
  Object.keys(SKIN_FX).forEach(function (id) { A.SKIN_FX[id] = SKIN_FX[id]; });
  try { window.SSEUK_CUTE_APPLIED = true; } catch (e) {}
})();
