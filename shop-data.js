/* 슥틱(SSEUKTIK) r74.1 — index.html 모듈 분리(MODULARIZATION_PLAN.md). index.html 보다 먼저 동기 로드되는 클래식 스크립트. */
// 꾸미기 상점 데이터 4종(SHOP_SKINS · SHOP_AVATARS · SHOP_FRAMES · SHOP_STAMPS) — 가격·구성 원본 그대로
(function () {
  /* r73: 가격 재산정(기본 0~10 유지 · 에픽 25~90 · 시그니처 200~300 · 신화 600~1,000) — reprice_r73.py */
  const SHOP_SKINS = [
    { id: "default", name: "미드나잇 네온", price: 0, bg: "#141824", bd: "rgba(255,255,255,0.10)", lbl: "BASIC"  },
    { id: "gold", name: "골든 헤어라인", price: 10, bg: "#1d1a15", bd: "rgba(196,162,104,0.40)", lbl: "BASIC"  },
    { id: "holo", name: "홀로그램 오로라", price: 10, bg: "#171a26", bd: "rgba(158,140,240,0.34)", lbl: "BASIC"  },
    { id: "mint", name: "네온 민트", price: 10, bg: "#121d1b", bd: "rgba(70,196,150,0.34)", lbl: "BASIC"  },
    { id: "nordic", name: "아이스 오로라", price: 10, bg: "#121a26", bd: "rgba(90,182,232,0.34)", lbl: "BASIC"  },
    { id: "rosegold", name: "로즈 네온", price: 10, bg: "#1e151a", bd: "rgba(232,128,148,0.34)", lbl: "BASIC"  },
    { id: "royal", name: "사파이어 바이올렛", price: 50, bg: "linear-gradient(135deg,#2a2a60 0%,#101026 100%)", bd: "rgba(129,140,248,0.86)", lbl: "EPIC" , sw: "0 0 0 1px rgba(129,140,248,0.40), 0 0 16px rgba(129,140,248,0.58), 0 0 30px rgba(129,140,248,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(129,140,248,0.12)" },
    { id: "pulse", name: "네온 펄스", price: 50, bg: "linear-gradient(135deg,#142850 0%,#2a1230 100%)", bd: "rgba(34,211,238,0.86)", lbl: "EPIC" , sw: "0 0 0 1px rgba(34,211,238,0.40), 0 0 16px rgba(34,211,238,0.58), 0 0 30px rgba(34,211,238,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(34,211,238,0.12)" },
    { id: "cyan", name: "일렉트릭 시안", price: 50, bg: "linear-gradient(135deg,#0c3346 0%,#061420 100%)", bd: "rgba(34,211,238,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(34,211,238,0.40), 0 0 16px rgba(34,211,238,0.58), 0 0 30px rgba(34,211,238,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(34,211,238,0.12)"  },
    { id: "violet", name: "바이올렛 미스트", price: 50, bg: "linear-gradient(135deg,#261b4e 0%,#0c091c 100%)", bd: "rgba(167,139,250,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(167,139,250,0.40), 0 0 16px rgba(167,139,250,0.58), 0 0 30px rgba(167,139,250,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(167,139,250,0.12)"  },
    { id: "crimson", name: "크림슨 벨벳", price: 50, bg: "linear-gradient(135deg,#421024 0%,#14060d 100%)", bd: "rgba(244,63,94,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(244,63,94,0.40), 0 0 16px rgba(244,63,94,0.58), 0 0 30px rgba(244,63,94,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(244,63,94,0.12)"  },
    { id: "emerald", name: "에메랄드 글래스", price: 50, bg: "linear-gradient(135deg,#0d362b 0%,#05130f 100%)", bd: "rgba(52,211,153,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(52,211,153,0.40), 0 0 16px rgba(52,211,153,0.58), 0 0 30px rgba(52,211,153,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(52,211,153,0.12)"  },
    { id: "arctic", name: "아틱 실버", price: 50, bg: "linear-gradient(135deg,#1c3a52 0%,#0a121c 100%)", bd: "rgba(186,230,253,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(186,230,253,0.40), 0 0 16px rgba(186,230,253,0.58), 0 0 30px rgba(186,230,253,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(186,230,253,0.12)"  },
    { id: "amber", name: "앰버 노바", price: 50, bg: "linear-gradient(135deg,#40270e 0%,#140c05 100%)", bd: "rgba(251,191,36,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(251,191,36,0.40), 0 0 16px rgba(251,191,36,0.58), 0 0 30px rgba(251,191,36,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(251,191,36,0.12)"  },
    { id: "indigo", name: "코스믹 인디고", price: 50, bg: "linear-gradient(135deg,#1c2158 0%,#080a1c 100%)", bd: "rgba(99,102,241,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(99,102,241,0.40), 0 0 16px rgba(99,102,241,0.58), 0 0 30px rgba(99,102,241,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(99,102,241,0.12)"  },
    { id: "sakura", name: "사쿠라 네온", price: 50, bg: "linear-gradient(135deg,#3e1734 0%,#15080f 100%)", bd: "rgba(244,114,182,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(244,114,182,0.40), 0 0 16px rgba(244,114,182,0.58), 0 0 30px rgba(244,114,182,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(244,114,182,0.12)"  },
    { id: "carbon", name: "카본 매트", price: 50, bg: "linear-gradient(135deg,#262a33 0%,#0c0d12 100%)", bd: "rgba(148,163,184,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(148,163,184,0.40), 0 0 16px rgba(148,163,184,0.58), 0 0 30px rgba(148,163,184,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(148,163,184,0.12)"  },
    { id: "prism", name: "프리즘 아우라", price: 50, bg: "linear-gradient(135deg,#2c1a56 0%,#0f0d22 100%)", bd: "rgba(192,132,252,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(192,132,252,0.40), 0 0 16px rgba(192,132,252,0.58), 0 0 30px rgba(192,132,252,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(192,132,252,0.12)"  },
    { id: "plasma", name: "플라즈마 코어", price: 50, bg: "linear-gradient(135deg,#3a1650 0%,#120818 100%)", bd: "rgba(244,114,182,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(244,114,182,0.40), 0 0 16px rgba(244,114,182,0.58), 0 0 30px rgba(244,114,182,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(244,114,182,0.12)"  },
    { id: "galaxy", name: "갤럭시 글래스", price: 50, bg: "linear-gradient(135deg,#182156 0%,#07081a 100%)", bd: "rgba(129,140,248,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(129,140,248,0.40), 0 0 16px rgba(129,140,248,0.58), 0 0 30px rgba(129,140,248,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(129,140,248,0.12)"  },
    { id: "jade", name: "제이드 네온", price: 50, bg: "linear-gradient(135deg,#0c362b 0%,#04100d 100%)", bd: "rgba(52,211,153,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(52,211,153,0.40), 0 0 16px rgba(52,211,153,0.58), 0 0 30px rgba(52,211,153,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(52,211,153,0.12)"  },
    { id: "moon", name: "블러드 문", price: 50, bg: "linear-gradient(135deg,#401126 0%,#12050a 100%)", bd: "rgba(251,113,133,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(251,113,133,0.40), 0 0 16px rgba(251,113,133,0.58), 0 0 30px rgba(251,113,133,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(251,113,133,0.12)"  },
    { id: "cobalt", name: "코발트 일렉트릭", price: 50, bg: "linear-gradient(135deg,#0f2d60 0%,#050b1a 100%)", bd: "rgba(56,189,248,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(56,189,248,0.40), 0 0 16px rgba(56,189,248,0.58), 0 0 30px rgba(56,189,248,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(56,189,248,0.12)"  },
    { id: "frost", name: "프로스트 글래스", price: 50, bg: "linear-gradient(135deg,#183648 0%,#08121a 100%)", bd: "rgba(186,230,253,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(186,230,253,0.40), 0 0 16px rgba(186,230,253,0.58), 0 0 30px rgba(186,230,253,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(186,230,253,0.12)"  },
    { id: "velvet", name: "벨벳 녹턴", price: 50, bg: "linear-gradient(135deg,#32134e 0%,#0d0514 100%)", bd: "rgba(192,132,252,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(192,132,252,0.40), 0 0 16px rgba(192,132,252,0.58), 0 0 30px rgba(192,132,252,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(192,132,252,0.12)"  },
    { id: "solar", name: "솔라 플레어", price: 50, bg: "linear-gradient(135deg,#3e220d 0%,#150a04 100%)", bd: "rgba(251,146,60,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(251,146,60,0.40), 0 0 16px rgba(251,146,60,0.58), 0 0 30px rgba(251,146,60,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(251,146,60,0.12)"  },
    { id: "chrome", name: "크롬 리퀴드", price: 50, bg: "linear-gradient(135deg,#2c3346 0%,#0d1018 100%)", bd: "rgba(203,213,225,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(203,213,225,0.40), 0 0 16px rgba(203,213,225,0.58), 0 0 30px rgba(203,213,225,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(203,213,225,0.12)"  },
    { id: "celestial", name: "셀레스티얼 크라운", price: 50, bg: "linear-gradient(135deg,#2a2358 0%,#1a1030 100%)", bd: "rgba(253,230,138,0.86)", lbl: "EPIC", sw: "0 0 0 1px rgba(253,230,138,0.40), 0 0 16px rgba(253,230,138,0.58), 0 0 30px rgba(253,230,138,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(253,230,138,0.12)"  },
    // r57 시그니처 HQ 12종 — 하이엔드 아트 스킨(skins/hq_*.webp + 다크 폴백). 기존 28종 ID·가격·보유 100% 보존
    { id: "hq_rose", name: "로즈 부르고뉴", price: 900, mythic: true, accent: "226,168,145", scrim: 0.36, lbl: "MYTHIC", img: "hq_rose.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(226,168,145,0.30) 0%, rgba(226,168,145,0.08) 48%, #08070b 100%)", bd: "rgba(226,168,145,0.62)", sw: "0 0 18px rgba(226,168,145,0.26), inset 0 0 14px rgba(226,168,145,0.12)"  },
    { id: "hq_champagne", name: "샴페인 느와르", price: 900, mythic: true, accent: "236,204,136", scrim: 0.34, lbl: "MYTHIC", img: "hq_champagne.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(236,204,136,0.30) 0%, rgba(236,204,136,0.08) 48%, #08070b 100%)", bd: "rgba(236,204,136,0.62)", sw: "0 0 18px rgba(236,204,136,0.26), inset 0 0 14px rgba(236,204,136,0.12)"  },
    { id: "hq_01", name: "로열 사파이어", price: 900, mythic: true, accent: "150,185,240", scrim: 0.42, lbl: "MYTHIC", img: "hq_01.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(150,185,240,0.30) 0%, rgba(150,185,240,0.08) 48%, #08070b 100%)", bd: "rgba(150,185,240,0.62)", sw: "0 0 18px rgba(150,185,240,0.26), inset 0 0 14px rgba(150,185,240,0.12)"  },
    { id: "hq_02", name: "블랙다이아 프리즘", price: 900, mythic: true, accent: "90,220,245", scrim: 0.36, lbl: "MYTHIC", img: "hq_02.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(90,220,245,0.30) 0%, rgba(90,220,245,0.08) 48%, #08070b 100%)", bd: "rgba(90,220,245,0.62)", sw: "0 0 18px rgba(90,220,245,0.26), inset 0 0 14px rgba(90,220,245,0.12)"  },
    { id: "hq_03", name: "에메랄드 벨벳", price: 900, mythic: true, accent: "220,185,105", scrim: 0.46, lbl: "MYTHIC", img: "hq_03.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(220,185,105,0.30) 0%, rgba(220,185,105,0.08) 48%, #08070b 100%)", bd: "rgba(220,185,105,0.62)", sw: "0 0 18px rgba(220,185,105,0.26), inset 0 0 14px rgba(220,185,105,0.12)"  },
    { id: "hq_04", name: "실크 진주 리본", price: 900, mythic: true, accent: "240,170,200", scrim: 0.6, lbl: "MYTHIC", img: "hq_04.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,170,200,0.30) 0%, rgba(240,170,200,0.08) 48%, #08070b 100%)", bd: "rgba(240,170,200,0.62)", sw: "0 0 18px rgba(240,170,200,0.26), inset 0 0 14px rgba(240,170,200,0.12)"  },
    { id: "hq_05", name: "크림슨 엠버", price: 900, mythic: true, accent: "255,120,90", scrim: 0.36, lbl: "MYTHIC", img: "hq_05.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,120,90,0.30) 0%, rgba(255,120,90,0.08) 48%, #08070b 100%)", bd: "rgba(255,120,90,0.62)", sw: "0 0 18px rgba(255,120,90,0.26), inset 0 0 14px rgba(255,120,90,0.12)"  },
    { id: "hq_06", name: "미드나잇 오로라", price: 900, mythic: true, accent: "160,180,255", scrim: 0.36, lbl: "MYTHIC", img: "hq_06.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(160,180,255,0.30) 0%, rgba(160,180,255,0.08) 48%, #08070b 100%)", bd: "rgba(160,180,255,0.62)", sw: "0 0 18px rgba(160,180,255,0.26), inset 0 0 14px rgba(160,180,255,0.12)"  },
    { id: "hq_07", name: "아이스 크리스탈", price: 900, mythic: true, accent: "170,220,255", scrim: 0.42, lbl: "MYTHIC", img: "hq_07.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(170,220,255,0.30) 0%, rgba(170,220,255,0.08) 48%, #08070b 100%)", bd: "rgba(170,220,255,0.62)", sw: "0 0 18px rgba(170,220,255,0.26), inset 0 0 14px rgba(170,220,255,0.12)"  },
    { id: "hq_08", name: "아메티스트", price: 900, mythic: true, accent: "200,150,255", scrim: 0.6, lbl: "MYTHIC", img: "hq_08.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(200,150,255,0.30) 0%, rgba(200,150,255,0.08) 48%, #08070b 100%)", bd: "rgba(200,150,255,0.62)", sw: "0 0 18px rgba(200,150,255,0.26), inset 0 0 14px rgba(200,150,255,0.12)"  },
    { id: "hq_09", name: "네온 홀로그램", price: 900, mythic: true, accent: "180,210,240", scrim: 0.34, lbl: "MYTHIC", img: "hq_09.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(180,210,240,0.30) 0%, rgba(180,210,240,0.08) 48%, #08070b 100%)", bd: "rgba(180,210,240,0.62)", sw: "0 0 18px rgba(180,210,240,0.26), inset 0 0 14px rgba(180,210,240,0.12)"  },
    { id: "hq_10", name: "블랙 마블 골드", price: 900, mythic: true, accent: "236,204,136", scrim: 0.52, lbl: "MYTHIC", img: "hq_10.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(236,204,136,0.30) 0%, rgba(236,204,136,0.08) 48%, #08070b 100%)", bd: "rgba(236,204,136,0.62)", sw: "0 0 18px rgba(236,204,136,0.26), inset 0 0 14px rgba(236,204,136,0.12)"  },
    // r73: 🏆 업적 전용 신화(비매품) 카드스킨 — 30일 연속 출석 달성 시에만 획득. price 없음(null) · achOnly · 구매 100% 차단 · skins/ach_najeon_dragon.webp (640×1138)
    { id: "ach_najeon_dragon", name: "나전칠기 수묵 청룡 · 먹빛 자개", price: null, hq: true, clsId: "hq_ach_najeon_dragon", achOnly: true, achKey: "att_30day", achReq: "30일 연속 출석", accent: "168,214,205", scrim: 0.42, lbl: "MYTHIC", bg: "radial-gradient(120% 90% at 50% 42%, rgba(168,214,205,0.30) 0%, rgba(168,214,205,0.08) 48%, #08070b 100%)", bd: "rgba(168,214,205,0.62)", sw: "0 0 18px rgba(168,214,205,0.26), inset 0 0 14px rgba(168,214,205,0.12)" },
    // r59 신화(MYTHIC) 카드스킨 3종 — 움직이는 영상 루프(skins/mythic_0N.mp4) + 포스터 WebP(skins/mythic_0N.webp) 폴백. 에픽·시그니처와 겹침 0
    { id: "mythic_sakura", name: "밤 벚꽃 & 샴페인 골드", price: 900, mythic: true, accent: "240,170,196", scrim: 0.44, lbl: "MYTHIC", vid: "mythic_01.mp4", poster: "mythic_01.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,170,196,0.30) 0%, rgba(240,170,196,0.08) 48%, #08070b 100%)", bd: "rgba(240,170,196,0.62)", sw: "0 0 18px rgba(240,170,196,0.28), inset 0 0 14px rgba(240,170,196,0.12)"  },
    { id: "mythic_swan", name: "블랙스완 깃털 & 골드", price: 900, mythic: true, accent: "236,204,136", scrim: 0.44, lbl: "MYTHIC", vid: "mythic_02.mp4", poster: "mythic_02.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(236,204,136,0.30) 0%, rgba(236,204,136,0.08) 48%, #08070b 100%)", bd: "rgba(236,204,136,0.62)", sw: "0 0 18px rgba(236,204,136,0.28), inset 0 0 14px rgba(236,204,136,0.12)"  },
    { id: "mythic_nebula", name: "갤럭시 성운 & 별똥별", price: 900, mythic: true, accent: "150,150,255", scrim: 0.46, lbl: "MYTHIC", vid: "mythic_03.mp4", poster: "mythic_03.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(150,150,255,0.30) 0%, rgba(150,150,255,0.08) 48%, #08070b 100%)", bd: "rgba(150,150,255,0.62)", sw: "0 0 18px rgba(150,150,255,0.28), inset 0 0 14px rgba(150,150,255,0.12)"  },
    // r60 신화(MYTHIC) 귀족 문장 카드스킨 3종 — 움직이는 영상 루프(skins/mythic_04~06.mp4) + 포스터 WebP(skins/mythic_04~06.webp) 폴백. 기존 카드스킨과 ID 겹침 0
    { id: "mythic_fleur", name: "로열 플뢰르드리스 & 사파이어", price: 900, mythic: true, accent: "126,164,235", scrim: 0.44, lbl: "MYTHIC", vid: "mythic_04_sapphire.mp4", poster: "mythic_04_sapphire.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(126,164,235,0.30) 0%, rgba(126,164,235,0.08) 48%, #08070b 100%)", bd: "rgba(126,164,235,0.62)", sw: "0 0 18px rgba(126,164,235,0.28), inset 0 0 14px rgba(126,164,235,0.12)"  },
    { id: "mythic_griffin", name: "그랜드 그리핀 크레스트 골드", price: 900, mythic: true, accent: "232,196,120", scrim: 0.44, lbl: "MYTHIC", vid: "mythic_05_griffin.mp4", poster: "mythic_05_griffin.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(232,196,120,0.30) 0%, rgba(232,196,120,0.08) 48%, #08070b 100%)", bd: "rgba(232,196,120,0.62)", sw: "0 0 18px rgba(232,196,120,0.28), inset 0 0 14px rgba(232,196,120,0.12)"  },
    { id: "mythic_burgundy", name: "임페리얼 버건디 왁스 & 로즈골드", price: 900, mythic: true, accent: "214,122,128", scrim: 0.44, lbl: "MYTHIC", vid: "mythic_06_burgundy.mp4", poster: "mythic_06_burgundy.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(214,122,128,0.30) 0%, rgba(214,122,128,0.08) 48%, #08070b 100%)", bd: "rgba(214,122,128,0.62)", sw: "0 0 18px rgba(214,122,128,0.28), inset 0 0 14px rgba(214,122,128,0.12)"  },
    { id: "mythic_me_01", name: "블루 일렉트릭 아크", price: 250, hq: true, accent: "96,164,255", scrim: 0.30, lbl: "SIGNATURE", clsId: "hq_me_01", img: "me_01.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(96,164,255,0.30) 0%, rgba(96,164,255,0.08) 48%, #08070b 100%)", bd: "rgba(96,164,255,0.62)", sw: "0 0 18px rgba(96,164,255,0.28), inset 0 0 14px rgba(96,164,255,0.12)"  },
    { id: "mythic_me_02", name: "블러드 문 코로나", price: 250, hq: true, accent: "240,84,88", scrim: 0.32, lbl: "SIGNATURE", clsId: "hq_me_02", img: "me_02.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,84,88,0.30) 0%, rgba(240,84,88,0.08) 48%, #08070b 100%)", bd: "rgba(240,84,88,0.62)", sw: "0 0 18px rgba(240,84,88,0.28), inset 0 0 14px rgba(240,84,88,0.12)"  },
    { id: "mythic_me_03", name: "에메랄드 아우로라 리본", price: 250, hq: true, accent: "72,224,168", scrim: 0.30, lbl: "SIGNATURE", clsId: "hq_me_03", img: "me_03.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(72,224,168,0.30) 0%, rgba(72,224,168,0.08) 48%, #08070b 100%)", bd: "rgba(72,224,168,0.62)", sw: "0 0 18px rgba(72,224,168,0.28), inset 0 0 14px rgba(72,224,168,0.12)"  },
    { id: "mythic_me_04", name: "화이트골드 슈퍼노바", price: 250, hq: true, accent: "244,222,164", scrim: 0.32, lbl: "SIGNATURE", clsId: "hq_me_04", img: "me_04.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(244,222,164,0.30) 0%, rgba(244,222,164,0.08) 48%, #08070b 100%)", bd: "rgba(244,222,164,0.62)", sw: "0 0 18px rgba(244,222,164,0.28), inset 0 0 14px rgba(244,222,164,0.12)"  },
    { id: "mythic_me_05", name: "바이올렛 보이드 포탈", price: 250, hq: true, accent: "170,116,250", scrim: 0.30, lbl: "SIGNATURE", clsId: "hq_me_05", img: "me_05.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(170,116,250,0.30) 0%, rgba(170,116,250,0.08) 48%, #08070b 100%)", bd: "rgba(170,116,250,0.62)", sw: "0 0 18px rgba(170,116,250,0.28), inset 0 0 14px rgba(170,116,250,0.12)"  },
    { id: "mythic_me_06", name: "프로스트 코멧 & 실버", price: 250, hq: true, accent: "180,216,244", scrim: 0.30, lbl: "SIGNATURE", clsId: "hq_me_06", img: "me_06.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(180,216,244,0.30) 0%, rgba(180,216,244,0.08) 48%, #08070b 100%)", bd: "rgba(180,216,244,0.62)", sw: "0 0 18px rgba(180,216,244,0.28), inset 0 0 14px rgba(180,216,244,0.12)"  },
    { id: "mythic_m2_01", name: "셀레스티얼 아스트롤라베 골드", price: 900, mythic: true, accent: "214,186,124", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_01.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(214,186,124,0.30) 0%, rgba(214,186,124,0.08) 48%, #08070b 100%)", bd: "rgba(214,186,124,0.62)", sw: "0 0 18px rgba(214,186,124,0.28), inset 0 0 14px rgba(214,186,124,0.12)"  },
    { id: "mythic_m2_02", name: "블랙 오팔 & 실버 오로라", price: 900, mythic: true, accent: "190,202,224", scrim: 0.36, lbl: "MYTHIC", img: "m2_cs_02.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(190,202,224,0.30) 0%, rgba(190,202,224,0.08) 48%, #08070b 100%)", bd: "rgba(190,202,224,0.62)", sw: "0 0 18px rgba(190,202,224,0.28), inset 0 0 14px rgba(190,202,224,0.12)"  },
    { id: "mythic_m2_03", name: "문라이트 아이스 팰리스", price: 900, mythic: true, accent: "172,216,246", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_03.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(172,216,246,0.30) 0%, rgba(172,216,246,0.08) 48%, #08070b 100%)", bd: "rgba(172,216,246,0.62)", sw: "0 0 18px rgba(172,216,246,0.28), inset 0 0 14px rgba(172,216,246,0.12)"  },
    { id: "mythic_m2_04", name: "앤틱 투르비용 클락워크", price: 900, mythic: true, accent: "206,172,112", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_04.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(206,172,112,0.30) 0%, rgba(206,172,112,0.08) 48%, #08070b 100%)", bd: "rgba(206,172,112,0.62)", sw: "0 0 18px rgba(206,172,112,0.28), inset 0 0 14px rgba(206,172,112,0.12)"  },
    { id: "mythic_m2_05", name: "로열 제이드 & 골드 필리그리", price: 900, mythic: true, accent: "110,204,156", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_05.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(110,204,156,0.30) 0%, rgba(110,204,156,0.08) 48%, #08070b 100%)", bd: "rgba(110,204,156,0.62)", sw: "0 0 18px rgba(110,204,156,0.28), inset 0 0 14px rgba(110,204,156,0.12)"  },
    { id: "mythic_m2_06", name: "아메티스트 드루지 & 펄", price: 900, mythic: true, accent: "180,144,238", scrim: 0.36, lbl: "MYTHIC", img: "m2_cs_06.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(180,144,238,0.30) 0%, rgba(180,144,238,0.08) 48%, #08070b 100%)", bd: "rgba(180,144,238,0.62)", sw: "0 0 18px rgba(180,144,238,0.28), inset 0 0 14px rgba(180,144,238,0.12)"  },
    { id: "mythic_m2_07", name: "다크 보태니컬 화이트 릴리", price: 900, mythic: true, accent: "224,216,196", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_07.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(224,216,196,0.30) 0%, rgba(224,216,196,0.08) 48%, #08070b 100%)", bd: "rgba(224,216,196,0.62)", sw: "0 0 18px rgba(224,216,196,0.28), inset 0 0 14px rgba(224,216,196,0.12)"  },
    { id: "mythic_m2_08", name: "솔라 이클립스 링", price: 900, mythic: true, accent: "238,194,112", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_08.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(238,194,112,0.30) 0%, rgba(238,194,112,0.08) 48%, #08070b 100%)", bd: "rgba(238,194,112,0.62)", sw: "0 0 18px rgba(238,194,112,0.28), inset 0 0 14px rgba(238,194,112,0.12)"  },
    { id: "mythic_m2_09", name: "임페리얼 터쿼이즈 & 브라스", price: 900, mythic: true, accent: "96,204,198", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_09.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(96,204,198,0.30) 0%, rgba(96,204,198,0.08) 48%, #08070b 100%)", bd: "rgba(96,204,198,0.62)", sw: "0 0 18px rgba(96,204,198,0.28), inset 0 0 14px rgba(96,204,198,0.12)"  },
    { id: "mythic_m2_10", name: "벨벳 느와르 & 피닉스 엠버", price: 900, mythic: true, accent: "238,132,76", scrim: 0.34, lbl: "MYTHIC", img: "m2_cs_10.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(238,132,76,0.30) 0%, rgba(238,132,76,0.08) 48%, #08070b 100%)", bd: "rgba(238,132,76,0.62)", sw: "0 0 18px rgba(238,132,76,0.28), inset 0 0 14px rgba(238,132,76,0.12)"  },
    // r67 신화(MYTHIC) 에너지 카드스킨 +3종 (skins/me_07~09.webp · 280~300 코인 · 칠흑 벨벳 순흑 중앙 + 테두리·코너 발광 에너지 · 정지 WebP + .skin-sheen + mythSkinAura)
    { id: "mythic_me_07", name: "크림슨 라이트닝 & 옵시디언", price: 900, mythic: true, accent: "255,84,84", scrim: 0.32, lbl: "MYTHIC", img: "me_07.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(255,84,84,0.30) 0%, rgba(255,84,84,0.08) 48%, #08070b 100%)", bd: "rgba(255,84,84,0.62)", sw: "0 0 18px rgba(255,84,84,0.28), inset 0 0 14px rgba(255,84,84,0.12)"  },
    { id: "mythic_me_08", name: "골드 블랙홀 & 샴페인 이벤트호라이즌", price: 900, mythic: true, accent: "240,204,124", scrim: 0.32, lbl: "MYTHIC", img: "me_08.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(240,204,124,0.30) 0%, rgba(240,204,124,0.08) 48%, #08070b 100%)", bd: "rgba(240,204,124,0.62)", sw: "0 0 18px rgba(240,204,124,0.28), inset 0 0 14px rgba(240,204,124,0.12)"  },
    { id: "mythic_me_09", name: "터쿼이즈 플라즈마 & 실버 미스트", price: 900, mythic: true, accent: "96,220,214", scrim: 0.30, lbl: "MYTHIC", img: "me_09.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(96,220,214,0.30) 0%, rgba(96,220,214,0.08) 48%, #08070b 100%)", bd: "rgba(96,220,214,0.62)", sw: "0 0 18px rgba(96,220,214,0.28), inset 0 0 14px rgba(96,220,214,0.12)"  },
    // r68 신화(MYTHIC) 움직이는 카드스킨 +5종 — skins/mv_01~05.mp4 영상 루프 + skins/mv_01~05.webp 포스터 폴백 · 300~320 코인 · 칠흑 벨벳 순흑 중앙 25~75% + 코너·테두리 3D 발광 에너지
    { id: "mythic_mv_01", name: "로열 인페르노 골드 드래곤", price: 900, mythic: true, accent: "251,191,36", scrim: 0.44, lbl: "MYTHIC", vid: "mv_01.mp4", poster: "mv_01.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(251,191,36,0.30) 0%, rgba(251,191,36,0.08) 48%, #08070b 100%)", bd: "rgba(251,191,36,0.62)", sw: "0 0 18px rgba(251,191,36,0.28), inset 0 0 14px rgba(251,191,36,0.12)"  },
    { id: "mythic_mv_02", name: "딥 오션 아비스 & 블루 노바", price: 900, mythic: true, accent: "56,189,248", scrim: 0.44, lbl: "MYTHIC", vid: "mv_02.mp4", poster: "mv_02.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(56,189,248,0.30) 0%, rgba(56,189,248,0.08) 48%, #08070b 100%)", bd: "rgba(56,189,248,0.62)", sw: "0 0 18px rgba(56,189,248,0.28), inset 0 0 14px rgba(56,189,248,0.12)"  },
    { id: "mythic_mv_03", name: "아메티스트 스타라이트 프리즘", price: 900, mythic: true, accent: "192,132,252", scrim: 0.44, lbl: "MYTHIC", vid: "mv_03.mp4", poster: "mv_03.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(192,132,252,0.30) 0%, rgba(192,132,252,0.08) 48%, #08070b 100%)", bd: "rgba(192,132,252,0.62)", sw: "0 0 18px rgba(192,132,252,0.28), inset 0 0 14px rgba(192,132,252,0.12)"  },
    { id: "mythic_mv_04", name: "에메랄드 바질리스크 & 골드 미스트", price: 900, mythic: true, accent: "52,211,153", scrim: 0.44, lbl: "MYTHIC", vid: "mv_04.mp4", poster: "mv_04.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(52,211,153,0.30) 0%, rgba(52,211,153,0.08) 48%, #08070b 100%)", bd: "rgba(52,211,153,0.62)", sw: "0 0 18px rgba(52,211,153,0.28), inset 0 0 14px rgba(52,211,153,0.12)"  },
    { id: "mythic_mv_05", name: "실버 발키리 & 프로스트 라이트닝", price: 900, mythic: true, accent: "226,232,240", scrim: 0.44, lbl: "MYTHIC", vid: "mv_05.mp4", poster: "mv_05.webp", bg: "radial-gradient(120% 90% at 50% 42%, rgba(226,232,240,0.30) 0%, rgba(226,232,240,0.08) 48%, #08070b 100%)", bd: "rgba(226,232,240,0.62)", sw: "0 0 18px rgba(226,232,240,0.28), inset 0 0 14px rgba(226,232,240,0.12)"  },
    // r76 r78: 시즌 한정 신화 카드스킨 2종 — skins/season_0N.webp · 판매기간 밖이면 상점 신규 판매만 숨김(보유자는 유지)
    { id: "season_01_seollal", name: "설날 달빛 한옥 & 청사초롱 자개", price: 900, hq: true, mythic: true, season: "2027_seollal", on: "2027-01-24T00:00:00+09:00", off: "2027-02-10T00:00:00+09:00", accent: "236,204,136", scrim: 0.44, lbl: "SEASON", bg: "radial-gradient(120% 90% at 50% 42%, rgba(236,204,136,0.30) 0%, rgba(236,204,136,0.08) 48%, #08070b 100%)", bd: "rgba(236,204,136,0.62)", sw: "0 0 18px rgba(236,204,136,0.26), inset 0 0 14px rgba(236,204,136,0.12)" },
    { id: "season_02_valentine", name: "발렌타인 로즈 초콜릿 벨벳", price: 900, hq: true, mythic: true, season: "2027_valentine", on: "2027-01-31T00:00:00+09:00", off: "2027-02-15T00:00:00+09:00", accent: "226,168,145", scrim: 0.44, lbl: "SEASON", bg: "radial-gradient(120% 90% at 50% 42%, rgba(226,168,145,0.30) 0%, rgba(226,168,145,0.08) 48%, #08070b 100%)", bd: "rgba(226,168,145,0.62)", sw: "0 0 18px rgba(226,168,145,0.26), inset 0 0 14px rgba(226,168,145,0.12)" }
  ];
  var ART = window.SSEUK_ART_DATA || {};
  var AVATAR_DEFS = ART.AVATAR_DEFS || {};
  var AVATAR_KEYS = Object.keys(AVATAR_DEFS);
  const SHOP_AVATARS = AVATAR_KEYS.map(id => ({ id, name: AVATAR_DEFS[id].name, price: AVATAR_DEFS[id].price })).concat([
    // r59 시그니처 HQ 캐릭터 6종 (skins/av_hq_0N.webp · 100~120 코인)
    { id: "av_hq_01", name: "임페리얼 피닉스", price: 250 }, { id: "av_hq_02", name: "로열 백조", price: 250 }, { id: "av_hq_03", name: "옵시디언 드래곤", price: 250 },
    { id: "av_hq_04", name: "셀레스티얼 울프", price: 250 }, { id: "av_hq_05", name: "골든 모나크", price: 250 }, { id: "av_hq_06", name: "아메티스트 캣", price: 250 },
    // r59 신화 귀족 문장 캐릭터 3종 (skins/mythic_av_0N.webp · 180~220 코인)
    { id: "mythic_av_01", name: "로열 그리핀 크레스트", price: 700 }, { id: "mythic_av_02", name: "플뢰르드리스 소버린", price: 700 }, { id: "mythic_av_03", name: "임페리얼 라이온 쉴드", price: 700 },
    // r62 신화 캐릭터 10종 (skins/m2_av_0N.webp · 160~200 코인 · r61 회전 링·3D 엠블럼·스파클 그대로)
    { id: "mythic_av_m2_01", name: "임페리얼 페가수스 크레스트", price: 700 }, { id: "mythic_av_m2_02", name: "셀레스티얼 문아울 엠블럼", price: 700 }, { id: "mythic_av_m2_03", name: "에메랄드 스태그 크라운", price: 700 }, { id: "mythic_av_m2_04", name: "로열 씨호스 오션실", price: 700 }, { id: "mythic_av_m2_05", name: "오닉스 팬서 소버린", price: 700 }, { id: "mythic_av_m2_06", name: "크림슨 유니콘 쉴드", price: 700 }, { id: "mythic_av_m2_07", name: "아우룸 선버스트 아스트랄", price: 700 }, { id: "mythic_av_m2_08", name: "사파이어 팰컨 크레스트", price: 700 }, { id: "mythic_av_m2_09", name: "바로크 골든 키 & 로즈", price: 700 }, { id: "mythic_av_m2_10", name: "임페리얼 티아라 릴리", price: 700 },
    // r67 신화 캐릭터 3종 (skins/m2_av_11~13.webp · 220~240 코인 · r61 회전 링·3D 스윙·4각 별 그대로)
    { id: "mythic_av_m2_11", name: "셀레스티얼 솔라 피닉스 크레스트", price: 700 }, { id: "mythic_av_m2_12", name: "미드나잇 문라이트 울프 엠블럼", price: 700 }, { id: "mythic_av_m2_13", name: "에메랄드 서펜트 크라운 쉴드", price: 700 }
  ]);
  const SHOP_FRAMES = [
    { id: "default", name: "기본 링", price: 0, cls: "" }, { id: "gold", name: "골드 아우라", price: 10, cls: "frame-gold"  },
    { id: "mint", name: "민트 링", price: 10, cls: "frame-mint" }, { id: "fire", name: "불꽃 테두리", price: 50, cls: "frame-fire"  },
    { id: "prism", name: "프리즘 링", price: 50, cls: "frame-prism" }, { id: "stardust", name: "스타더스트 링", price: 50, cls: "frame-stardust" , sw: "0 0 0 1px rgba(192,132,252,0.40), 0 0 16px rgba(192,132,252,0.58), 0 0 30px rgba(192,132,252,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(192,132,252,0.12)" },
    { id: "cyan", name: "시안 튜브", price: 10, cls: "frame-cyan" }, { id: "violet", name: "바이올렛 헤일로", price: 10, cls: "frame-violet" , sw: "0 0 0 1px rgba(34,211,238,0.40), 0 0 16px rgba(34,211,238,0.58), 0 0 30px rgba(34,211,238,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(34,211,238,0.12)" },
    { id: "rose", name: "로즈 네온 링", price: 10, cls: "frame-rose" }, { id: "laser", name: "민트 레이저", price: 10, cls: "frame-laser" },
    { id: "chrome", name: "크롬 실버 링", price: 10, cls: "frame-chrome" }, { id: "duo", name: "듀얼 시안-핑크", price: 50, cls: "frame-duo" , sw: "0 0 0 1px rgba(203,213,225,0.40), 0 0 16px rgba(203,213,225,0.58), 0 0 30px rgba(203,213,225,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(203,213,225,0.12)" },
    { id: "geo", name: "더블 기하학 링", price: 50, cls: "frame-geo" }, { id: "aurora", name: "트리플 오로라", price: 50, cls: "frame-aurora" },
    { id: "amber", name: "앰버 스파크", price: 50, cls: "frame-amber" }, { id: "carbon", name: "스텔스 카본", price: 50, cls: "frame-carbon" , sw: "0 0 0 1px rgba(251,191,36,0.40), 0 0 16px rgba(251,191,36,0.58), 0 0 30px rgba(251,191,36,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(251,191,36,0.12)" },
    { id: "plasma", name: "플라즈마 링", price: 50, cls: "frame-plasma" }, { id: "jade", name: "제이드 링", price: 50, cls: "frame-jade" , sw: "0 0 0 1px rgba(244,114,182,0.40), 0 0 16px rgba(244,114,182,0.58), 0 0 30px rgba(244,114,182,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(244,114,182,0.12)" },
    { id: "cobalt", name: "코발트 이중 링", price: 50, cls: "frame-cobalt" }, { id: "nova", name: "노바 버스트 링", price: 50, cls: "frame-nova" , sw: "0 0 0 1px rgba(56,189,248,0.40), 0 0 16px rgba(56,189,248,0.58), 0 0 30px rgba(56,189,248,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(56,189,248,0.12)" },
    { id: "lunar", name: "루나 실버 링", price: 50, cls: "frame-lunar" }, { id: "solar", name: "솔라 골드 링", price: 50, cls: "frame-solar" },
    { id: "frost", name: "프로스트 링", price: 50, cls: "frame-frost" }, { id: "obsidian", name: "옵시디언 링", price: 50, cls: "frame-obsidian" , sw: "0 0 0 1px rgba(186,230,253,0.40), 0 0 16px rgba(186,230,253,0.58), 0 0 30px rgba(186,230,253,0.26), inset 0 0 16px rgba(0,0,0,0.52), inset 0 0 22px rgba(186,230,253,0.12)" },
    { id: "neon", name: "트리플 네온 링", price: 50, cls: "frame-neon" }, { id: "eclipse", name: "이클립스 크라운 링", price: 50, cls: "frame-eclipse" },
    // r59 시그니처 HQ 테두리 6종 (skins/fr_hq_0N.webp · 256 RGBA 투명 마스크 · 100~120 코인)
    { id: "fr_hq_01", name: "샴페인 골드 월계관", price: 250, cls: "frame-fr_hq_01", img: true, rimg: 1.436 }, { id: "fr_hq_02", name: "로즈골드 버건디 로즈", price: 250, cls: "frame-fr_hq_02", img: true, rimg: 1.603 },
    { id: "fr_hq_03", name: "블랙다이아 프리즘 링", price: 250, cls: "frame-fr_hq_03", img: true, rimg: 1.603 }, { id: "fr_hq_04", name: "에메랄드 로열 링", price: 250, cls: "frame-fr_hq_04", img: true, rimg: 1.547 },
    { id: "fr_hq_05", name: "아이스 크리스탈 헤일로", price: 250, cls: "frame-fr_hq_05", img: true, rimg: 2.028 }, { id: "fr_hq_06", name: "크림슨 엠버 링", price: 250, cls: "frame-fr_hq_06", img: true, rimg: 1.582 },
    // r59 신화 귀족 문장 테두리 3종 (skins/mythic_fr_0N.webp · 중앙 투명 원형 마스크 · 200~220 코인 · 느린 회전 + 빛번짐 펄스)
    { id: "mythic_fr_01", name: "바로크 아칸서스 골드 링", price: 700, cls: "frame-mythic_fr_01", img: true, rimg: 1.652 }, { id: "mythic_fr_02", name: "로열 사파이어 인장 링", price: 700, cls: "frame-mythic_fr_02", img: true, rimg: 1.875 },
    { id: "mythic_fr_03", name: "크림슨 벨벳 문장 링", price: 700, cls: "frame-mythic_fr_03", img: true, rimg: 1.938 },
    // r62 신화 테두리 10종 (skins/m2_fr_0N.webp · 중앙 투명 원형 마스크 · 150~180 코인 · 느린 회전 + 컬러 글로우)
    { id: "mythic_fr_m2_01", name: "셀레스티얼 문페이즈 링", price: 700, cls: "frame-mythic_fr_m2_01", img: true, rimg: 1.984, file: "m2_fr_01.webp" }, { id: "mythic_fr_m2_02", name: "아메티스트 페더 헤일로", price: 700, cls: "frame-mythic_fr_m2_02", img: true, rimg: 1.997, file: "m2_fr_02.webp" }, { id: "mythic_fr_m2_03", name: "임페리얼 시계 기어 링", price: 700, cls: "frame-mythic_fr_m2_03", img: true, rimg: 1.634, file: "m2_fr_03.webp" },
    { id: "mythic_fr_m2_04", name: "진주 드롭 티아라 링", price: 700, cls: "frame-mythic_fr_m2_04", img: true, rimg: 1.509, file: "m2_fr_04.webp" }, { id: "mythic_fr_m2_05", name: "블랙 오닉스 썬레이 링", price: 700, cls: "frame-mythic_fr_m2_05", img: true, rimg: 2.138, file: "m2_fr_05.webp" }, { id: "mythic_fr_m2_06", name: "터쿼이즈 코랄 바로크 링", price: 700, cls: "frame-mythic_fr_m2_06", img: true, rimg: 2.043, file: "m2_fr_06.webp" },
    { id: "mythic_fr_m2_07", name: "로열 벚꽃 가지 링", price: 700, cls: "frame-mythic_fr_m2_07", img: true, rimg: 1.616, file: "m2_fr_07.webp" }, { id: "mythic_fr_m2_08", name: "옵시디언 드래곤 스케일 링", price: 700, cls: "frame-mythic_fr_m2_08", img: true, rimg: 1.647, file: "m2_fr_08.webp" }, { id: "mythic_fr_m2_09", name: "화이트 마블 필리그리 링", price: 700, cls: "frame-mythic_fr_m2_09", img: true, rimg: 1.902, file: "m2_fr_09.webp" },
    { id: "mythic_fr_m2_10", name: "아우로라 오팔 프리즘 링", price: 700, cls: "frame-mythic_fr_m2_10", img: true, rimg: 1.911, file: "m2_fr_10.webp" },
    // r67 신화 테두리 3종 (skins/m2_fr_11~13.webp · 중앙 투명 원형 마스크 · 180~200 코인 · 느린 회전 + 컬러 글로우)
    { id: "mythic_fr_m2_11", name: "골든 솔라 크라운 헤일로 링", price: 700, cls: "frame-mythic_fr_m2_11", img: true, rimg: 1.932, file: "m2_fr_11.webp" }, { id: "mythic_fr_m2_12", name: "오팔 나비 크리스탈 링", price: 700, cls: "frame-mythic_fr_m2_12", img: true, rimg: 1.633, file: "m2_fr_12.webp" }, { id: "mythic_fr_m2_13", name: "블러드 루비 가시덩굴 링", price: 700, cls: "frame-mythic_fr_m2_13", img: true, rimg: 1.725, file: "m2_fr_13.webp" },
    // r73: 🏆 업적 전용 신화(비매품) 테두리 — 누적 투표 1,000회 · price null · achOnly · 구매 100% 차단 · skins/ach_taegeuk_ring.webp
    { id: "ach_taegeuk_ring", name: "태극 수묵 음양 기류 링", price: null, cls: "frame-mythic_ach_taegeuk_ring", img: true, rimg: 1.671, achOnly: true, achKey: "votes_1000", achReq: "누적 투표 1,000회" },
    // r73: ③ 시그니처 테두리 — 비취 연꽃 & 청화 구름 링(250코인 · 일반 구매) · skins/hq_jade_lotus.webp
    { id: "hq_jade_lotus", name: "비취 연꽃 & 청화 구름 링", price: 250, cls: "frame-fr_hq_07", img: true, rimg: 1.671 }
  ];
  const SHOP_STAMPS = [
    { id: "rect", name: "클래식 사각", price: 0, lbl: "RECT" },
    { id: "circle", name: "인감 원형", price: 10, lbl: "CIRCLE" },
    { id: "gold", name: "골드 엠블럼", price: 50, lbl: "GOLD"  },
    { id: "crown", name: "크라운 쉴드", price: 50, lbl: "CROWN" },
    { id: "hex", name: "헥사곤 씰", price: 10, lbl: "HEX" },
    { id: "burst", name: "스타버스트", price: 50, lbl: "BURST" },
    { id: "twin", name: "더블 링 마크", price: 10, lbl: "TWIN" },
    { id: "gem", name: "다이아몬드 크레스트", price: 50, lbl: "GEM" },
    { id: "laurel", name: "로렐 리스", price: 50, lbl: "LAUREL" },
    { id: "inf", name: "인피니티 인장", price: 50, lbl: "INFINITY" },
    { id: "shield", name: "네온 쉴드", price: 50, lbl: "SHIELD" },
    { id: "orbit", name: "오비탈 링", price: 50, lbl: "ORBIT" },
    { id: "tri", name: "트리니티 마크", price: 50, lbl: "TRINITY" },
    { id: "prismst", name: "프리즘 스탬프", price: 50, lbl: "PRISM" },
    { id: "star", name: "노스 스타", price: 50, lbl: "STAR" },
    { id: "wave", name: "네온 웨이브", price: 50, lbl: "WAVE" },
    { id: "bolt", name: "볼트 서지", price: 50, lbl: "BOLT" },
    { id: "luna", name: "루나 크레센트", price: 50, lbl: "LUNA" },
    { id: "bloom", name: "로즈 블룸", price: 50, lbl: "BLOOM" },
    { id: "compass", name: "컴퍼스 로즈", price: 50, lbl: "COMPASS" },
    { id: "pixel", name: "픽셀 글리치", price: 50, lbl: "PIXEL" },
    { id: "sun", name: "솔라 리프", price: 50, lbl: "SOLAR" },
    { id: "anchor", name: "앵커 크레스트", price: 50, lbl: "ANCHOR" },
    { id: "apex", name: "에이펙스 크라운", price: 50, lbl: "APEX" },
    // r59 시그니처 HQ 도장 6종 (skins/st_hq_0N.webp · 중앙 여백에 YES/NO 합성 · 100~120 코인)
    { id: "st_hq_01", name: "샴페인 골드 로열 왁스 실", price: 250, lbl: "SIGNATURE", img: true, cx: 517.12, cy: 561.15, r: 179.2, wf: 0.82, accent: "236,204,136" },
    { id: "st_hq_02", name: "크림슨 루비 임페리얼 실", price: 250, lbl: "SIGNATURE", img: true, cx: 510.98, cy: 584.7, r: 211.46, wf: 0.82, accent: "226,122,134" },
    { id: "st_hq_03", name: "블랙다이아 프리즘 쉴드", price: 250, lbl: "SIGNATURE", img: true, cx: 512, cy: 573.44, r: 194.56, wf: 0.82, accent: "110,220,255" },
    { id: "st_hq_04", name: "에메랄드 로열 크라운 실", price: 250, lbl: "SIGNATURE", img: true, cx: 510.98, cy: 625.66, r: 177.15, wf: 0.82, accent: "86,214,160" },
    { id: "st_hq_05", name: "아이스 크리스탈 발키리 실", price: 250, lbl: "SIGNATURE", img: true, cx: 510.98, cy: 565.25, r: 182.78, wf: 0.82, accent: "170,220,255" },
    { id: "st_hq_06", name: "로즈골드 진주 코르사주 실", price: 250, lbl: "SIGNATURE", img: true, cx: 512, cy: 583.68, r: 170.5, wf: 0.82, accent: "240,150,175" },
    // r64 시그니처 HQ 도장 +7종 (skins/hq_st_m2_0N.webp · 원형 3D 럭셔리 왁스·메탈 인장 · 100~120 코인 · 정적 — 신화와 차별화)
    { id: "hq_st_m2_01", name: "아스트랄 컴퍼스 실", price: 250, lbl: "SIGNATURE", img: true, cx: 511.9, cy: 513.5, r: 210.0, wf: 0.82, accent: "232,200,130" },
    { id: "hq_st_m2_02", name: "블랙 오닉스 소버린 실", price: 250, lbl: "SIGNATURE", img: true, cx: 513.3, cy: 519.4, r: 309.0, wf: 0.82, accent: "205,215,228" },
    { id: "hq_st_m2_03", name: "문라이트 사파이어 왁스", price: 250, lbl: "SIGNATURE", img: true, cx: 512.1, cy: 514.3, r: 243.0, wf: 0.82, accent: "120,170,245" },
    { id: "hq_st_m2_04", name: "골든 스완 윙 인장", price: 250, lbl: "SIGNATURE", img: true, cx: 511.5, cy: 514.7, r: 268.0, wf: 0.82, accent: "240,215,165" },
    { id: "hq_st_m2_05", name: "로즈쿼츠 리본 메달리온", price: 250, lbl: "SIGNATURE", img: true, cx: 512.0, cy: 470.1, r: 292.0, wf: 0.82, accent: "235,165,175" },
    { id: "hq_st_m2_06", name: "제이드 엠퍼러 링 실", price: 250, lbl: "SIGNATURE", img: true, cx: 512.0, cy: 516.1, r: 269.0, wf: 0.82, accent: "95,200,150" },
    { id: "hq_st_m2_07", name: "아메티스트 크리스탈 실", price: 250, lbl: "SIGNATURE", img: true, cx: 511.5, cy: 513.1, r: 235.0, wf: 0.82, accent: "185,140,245" },
    // r65 시그니처 HQ 도장 +5종 (skins/hq_st_m2_08~12.webp · 원형 3D 럭셔리 왁스·메탈 인장 · 110~120 코인 · 정적 — 신화와 차별화)
    { id: "hq_st_m2_08", name: "앤틱 브론즈 아워글래스 실", price: 250, lbl: "SIGNATURE", img: true, cx: 513.2, cy: 516.6, r: 249.0, wf: 0.82, accent: "205,160,110" },
    { id: "hq_st_m2_09", name: "화이트 펄 드롭 왁스", price: 250, lbl: "SIGNATURE", img: true, cx: 513.1, cy: 517.5, r: 255.1, wf: 0.82, accent: "232,222,205" },
    { id: "hq_st_m2_10", name: "오팔 프리즘 크라운 실", price: 250, lbl: "SIGNATURE", img: true, cx: 511.4, cy: 556.5, r: 242.0, wf: 0.82, accent: "190,212,230" },
    { id: "hq_st_m2_11", name: "터쿼이즈 마블 골드 왁스", price: 250, lbl: "SIGNATURE", img: true, cx: 510.5, cy: 510.5, r: 220.0, wf: 0.82, accent: "70,180,180" },
    { id: "hq_st_m2_12", name: "플래티넘 스타버스트 메달", price: 250, lbl: "SIGNATURE", img: true, cx: 513.0, cy: 514.5, r: 234.0, wf: 0.82, accent: "210,220,235" },
    // r66 시그니처 HQ 도장 +5종 (skins/hq_st_m2_13~17.webp · 원형 3D 럭셔리 왁스·메탈 인장 · 110~120 코인 · 정적 — 신화와 차별화)
    { id: "hq_st_m2_13", name: "코발트 블루 길로슈 왁스", price: 250, lbl: "SIGNATURE", img: true, cx: 508.0, cy: 506.5, r: 216.0, wf: 0.82, accent: "70,115,215" },
    { id: "hq_st_m2_14", name: "샴페인 로즈 카메오 메달", price: 250, lbl: "SIGNATURE", img: true, cx: 511.0, cy: 509.9, r: 243.0, wf: 0.82, accent: "235,170,155" },
    { id: "hq_st_m2_15", name: "말라카이트 그린 골드 실", price: 250, lbl: "SIGNATURE", img: true, cx: 508.7, cy: 507.4, r: 180.0, wf: 0.82, accent: "60,170,130" },
    { id: "hq_st_m2_16", name: "옵시디언 크라운 다이아 메달", price: 250, lbl: "SIGNATURE", img: true, cx: 509.8, cy: 520.9, r: 218.0, wf: 0.82, accent: "200,210,225" },
    { id: "hq_st_m2_17", name: "로열 아이보리 라벤더 왁스", price: 250, lbl: "SIGNATURE", img: true, cx: 508.3, cy: 508.5, r: 222.0, wf: 0.82, accent: "170,155,195" },
    // r59 신화 귀족 문장 도장 3종 (skins/mythic_st_0N.webp · 180~220 코인)
    { id: "mythic_st_01", name: "그랜드 플뢰르드리스 왁스 실", price: 700, lbl: "MYTHIC", img: true, cx: 501, cy: 631, r: 199.8, wf: 0.80, accent: "240,206,132" },
    { id: "mythic_st_02", name: "아르모리얼 크라운 실드 실", price: 700, lbl: "MYTHIC", img: true, cx: 529, cy: 533, r: 180.0, wf: 0.80, accent: "226,196,140" },
    { id: "mythic_st_03", name: "임페리얼 루비 문장 왁스 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.7, cy: 525.7, r: 254.3, wf: 0.80, accent: "235,112,122" },
    // r64 신화 귀족 문장 도장 +7종 (skins/m2_st_0N.webp · 160~180 코인 · r61 회전 후광+충격파 피니셔 동일 적용)
    { id: "mythic_st_m2_01", name: "임페리얼 세라프 윙 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.5, cy: 556.0, r: 234.0, wf: 0.80, accent: "158,197,255", file: "m2_st_01.webp" },
    { id: "mythic_st_m2_02", name: "블랙 오닉스 드래곤 크레스트", price: 700, lbl: "MYTHIC", img: true, cx: 511.5, cy: 516.4, r: 233.0, wf: 0.80, accent: "245,200,107", file: "m2_st_02.webp" },
    { id: "mythic_st_m2_03", name: "문라이트 페가수스 & 스타 실", price: 700, lbl: "MYTHIC", img: true, cx: 512.7, cy: 518.0, r: 230.0, wf: 0.80, accent: "138,184,255", file: "m2_st_03.webp" },
    { id: "mythic_st_m2_04", name: "에메랄드 스태그 크라운 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.8, cy: 515.2, r: 232.0, wf: 0.80, accent: "110,231,168", file: "m2_st_04.webp" },
    { id: "mythic_st_m2_05", name: "로열 버건디 로즈 & 키 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.0, cy: 511.4, r: 232.0, wf: 0.80, accent: "255,125,145", file: "m2_st_05.webp" },
    { id: "mythic_st_m2_06", name: "사파이어 피닉스 플레임 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.3, cy: 514.0, r: 233.0, wf: 0.80, accent: "123,180,255", file: "m2_st_06.webp" },
    { id: "mythic_st_m2_07", name: "아우룸 아스트롤라베 썬 실", price: 700, lbl: "MYTHIC", img: true, cx: 510.6, cy: 513.7, r: 232.0, wf: 0.80, accent: "255,216,132", file: "m2_st_07.webp" },
    // r65 신화 귀족 문장 도장 +5종 (skins/m2_st_08~12.webp · 170~190 코인 · r61 회전 후광+충격파 피니셔 동일 적용)
    { id: "mythic_st_m2_08", name: "아메티스트 페어리 티아라 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.5, cy: 514.7, r: 233.0, wf: 0.80, accent: "199,146,255", file: "m2_st_08.webp" },
    { id: "mythic_st_m2_09", name: "로즈골드 백조 & 펄 부케 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.6, cy: 513.8, r: 233.0, wf: 0.80, accent: "244,182,194", file: "m2_st_09.webp" },
    { id: "mythic_st_m2_10", name: "오팔 프리즘 임페리얼 쉴드 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.6, cy: 544.6, r: 232.0, wf: 0.80, accent: "124,232,255", file: "m2_st_10.webp" },
    { id: "mythic_st_m2_11", name: "크림슨 발키리 윙 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.5, cy: 574.3, r: 219.0, wf: 0.80, accent: "255,107,122", file: "m2_st_11.webp" },
    { id: "mythic_st_m2_12", name: "셀레스티얼 솔라 이클립스 실", price: 700, lbl: "MYTHIC", img: true, cx: 512.5, cy: 515.1, r: 222.1, wf: 0.80, accent: "255,210,117", file: "m2_st_12.webp" },
    // r66 신화 귀족 문장 도장 +5종 (skins/m2_st_13~17.webp · 180~200 코인 · r61 회전 후광+충격파 피니셔 동일 적용)
    { id: "mythic_st_m2_13", name: "로열 제이드 드래곤 엠퍼러 실", price: 700, lbl: "MYTHIC", img: true, cx: 512.0, cy: 615.0, r: 233.0, wf: 0.80, accent: "52,211,153", file: "m2_st_13.webp" },
    { id: "mythic_st_m2_14", name: "미드나잇 사파이어 발키리 쉴드", price: 700, lbl: "MYTHIC", img: true, cx: 512.6, cy: 511.5, r: 232.8, wf: 0.80, accent: "96,165,250", file: "m2_st_14.webp" },
    { id: "mythic_st_m2_15", name: "오팔 아스트랄 나비 크라운 실", price: 700, lbl: "MYTHIC", img: true, cx: 511.8, cy: 511.0, r: 233.0, wf: 0.80, accent: "232,121,249", file: "m2_st_15.webp" },
    { id: "mythic_st_m2_16", name: "블랙골드 천사 기어 크레스트", price: 700, lbl: "MYTHIC", img: true, cx: 511.8, cy: 513.4, r: 232.1, wf: 0.80, accent: "251,191,36", file: "m2_st_16.webp" },
    { id: "mythic_st_m2_17", name: "스칼렛 피닉스 로즈 크레스트", price: 700, lbl: "MYTHIC", img: true, cx: 512.1, cy: 547.3, r: 232.9, wf: 0.80, accent: "251,113,133", file: "m2_st_17.webp" },
    // r67 신화 도장 +3종 (skins/m2_st_18~20.webp · 190~210 코인 · r61 회전 후광+충격파 피니셔 동일 적용)
    { id: "mythic_st_m2_18", name: "화이트 다이아 세라핌 쉴드", price: 700, lbl: "MYTHIC", img: true, cx: 512.0, cy: 570.8, r: 233.0, wf: 0.80, accent: "224,242,254", file: "m2_st_18.webp" },
    { id: "mythic_st_m2_19", name: "골든 그리핀 크라운 소버린", price: 700, lbl: "MYTHIC", img: true, cx: 512.1, cy: 514.7, r: 233.0, wf: 0.80, accent: "252,211,77", file: "m2_st_19.webp" },
    { id: "mythic_st_m2_20", name: "바이올렛 이클립스 엠퍼러 실", price: 700, lbl: "MYTHIC", img: true, cx: 515.4, cy: 520.8, r: 233.0, wf: 0.80, accent: "192,132,252", file: "m2_st_20.webp" },
    // r73: 🏆 업적 전용 신화(비매품) 도장 — 내 질문 100표 달성 · price null · achOnly · 구매 100% 차단 · skins/ach_golden_eobo.webp
    { id: "ach_golden_eobo", name: "황금 어보 · 매화 낙관 실", price: null, lbl: "MYTHIC", img: true, cx: 511.5, cy: 443, r: 220, wf: 0.80, accent: "214,170,84", achOnly: true, achKey: "q_100", achReq: "내 질문 100표 달성" }
  ];
  /* r76.14: 자체 합성 타격음 15팩(클래식 4 + 모던 6 + 동양풍 5) + 번들 — 저장은 meta.sfxPack(장착)·shop.sfx(보유), 새 localStorage 키 0 */
  const SHOP_SFX = [
    { id: "sfx_typewriter", pack: "typewriter", name: "타자기 타격음", price: 100, lbl: "SFX", blurb: "경쾌한 타건과 벨로 “쓱”의 손맛을 살리는 클래식 팩" },
    { id: "sfx_droplet", pack: "droplet", name: "물방울 타격음", price: 100, lbl: "SFX", blurb: "맑은 물방울 블루프 — 조용하고 감성적인 팩" },
    { id: "sfx_katana", pack: "katana", name: "검기 타격음", price: 100, lbl: "SFX", blurb: "칼날이 공기를 가르는 슈윙과 메탈릭 링 — 손맛 최강" },
    { id: "sfx_arcade", pack: "arcade", name: "오락실 타격음", price: 100, lbl: "SFX", blurb: "코인 인서트와 파워업 런 — 레트로의 현대식 재해석" },
    { id: "sfx_mech", pack: "mech", name: "기계식 청축 키보드", price: 100, lbl: "SFX", blurb: "경쾌한 청축 더블 클릭과 4연타 롤 — 타건 손맛 그대로" },
    { id: "sfx_wood", pack: "wood", name: "우드 묵직한 도장", price: 100, lbl: "SFX", blurb: "마른 원목 톡톡 · 묵직한 도장 쾅까지 — 손에 잡히는 타격" },
    { id: "sfx_crystal", pack: "crystal", name: "크리스탈 샴페인", price: 100, lbl: "SFX", blurb: "샴페인 잔이 울리는 맑은 크리스탈 클링크" },
    { id: "sfx_laser", pack: "laser", name: "레이저 SF 펄스", price: 100, lbl: "SFX", blurb: "상승 사이버 스윕과 레이저 펄스 — SF 감성" },
    { id: "sfx_jazz", pack: "jazz", name: "재즈 피아노 터치", price: 100, lbl: "SFX", blurb: "Cmaj7 재즈 화음으로 부드럽게 — 피아노 터치" },
    { id: "sfx_bubble", pack: "bubble", name: "버블 팝 쿠션", price: 100, lbl: "SFX", blurb: "탱글한 버블 팝과 통통 튀는 연쇄 버블 — 가벼운 손맛" },
    { id: "sfx_gayageum", pack: "gayageum", name: "가야금 탄음", price: 100, lbl: "SFX", blurb: "가야금 탄음과 농현 — 애절한 동양의 울림" },
    { id: "sfx_chime", pack: "chime", name: "절 풍경 (풍령)", price: 100, lbl: "SFX", blurb: "절 풍경의 맑은 여운 — 바람결처럼 잔잔하게" },
    { id: "sfx_moktak", pack: "moktak", name: "목탁 · 죽비", price: 100, lbl: "SFX", blurb: "목탁 딱딱 · 죽비 탁 — 단정하고 깊은 울림" },
    { id: "sfx_gong", pack: "gong", name: "청동 징 / 대북", price: 100, lbl: "SFX", blurb: "청동 징과 대북의 공명 — 신화적 도장" },
    { id: "sfx_daegeum", pack: "daegeum", name: "대금 / 옥피리", price: 100, lbl: "SFX", blurb: "대금과 옥피리의 숨결 — 상승 휘몰이" },
    { id: "sfx_bundle_all", pack: "", bundle: true, packs: ["typewriter", "droplet", "katana", "arcade"], name: "타격음 4팩 번들", price: 320, lbl: "BUNDLE", blurb: "4팩 전체 320코인(20% 할인) — 전부 갖고 스와이프마다 기분 전환" }
  ];
  window.SSEUK_SHOP_DATA = Object.freeze({ SHOP_SKINS: SHOP_SKINS, SHOP_AVATARS: SHOP_AVATARS, SHOP_FRAMES: SHOP_FRAMES, SHOP_STAMPS: SHOP_STAMPS, SHOP_SFX: SHOP_SFX });
})();
