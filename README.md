# 슥틱 · SSEUKTIK

생각과 고민을 한 줄로 올리고, 좌(NO) / 우(YES) 스와이프로 투표하는 킬링타임 앱 **슥틱(SSEUKTIK)** 의 정적 웹 배포 저장소입니다.

- **라이브(대표):** https://sseuktik.2sellia.workers.dev/
- **미러:** https://2sellia.github.io/sseuktik/
- **구성**
  - `index.html` — 앱 본체(단일 페이지, r74 + r73 경제 밸런스 + r73.1 핫픽스 + r74.1 모듈 분리 + r74.2 PWA·Critical CSS·골든 첫 10장·내 스킨 보기·욕설/도배 필터 — 💘 커플·친구 궁합 리포트 `?match=` · 결과 카드 PNG · 꾸미기 240종 상점 · 업적 전용 신화 3종(비매품) · Cloudflare Turnstile 익명 로그인 보호)
  - `app.css` — 스타일시트(r74.2 경량 압축 309KB = r74.1 원문 362KB 에서 주석·불필요 공백만 제거, 규칙·값 100% 동일 · 비차단 로드)
  - `content-filter.js` — 욕설·변형 우회(시1발 등)·홍보 URL·연락처 도배 필터 모듈(r74.2 · 누락 시 기존 BANNED 폴백)
  - `manifest.webmanifest` · `sw.js` · `icon-180.png` · `icon-192.png` · `icon-512.png` — PWA 홈 화면 추가(확정 아이콘 02 듀얼 윙 카드 · r74.2 · 서비스 워커는 network-first·교차 출처/Supabase 패스스루)
  - `art-data.js` · `shop-data.js` · `sfx-pack.js` — 아이콘·아바타·도장 팔레트·칭호·상점 선반 / 꾸미기 240종 데이터 / Mixkit 차임 2종 (r74.1 모듈 분리 · `index.html` 보다 먼저 동기 로드, 누락 시 최소 폴백으로 부팅)
  - `seed-cards.json` — 시드 질문 240장(136KB · r74.1 에서 분리 · `index.html` 이 비동기로 합류, 실패 시 workers.dev 절대 URL → 인라인 5장 폴백)
  - `_headers` — Cloudflare Workers Static Assets 보안·캐시 헤더(`X-Frame-Options: DENY` · CSP · `/skins/*`·`/bgm/*` 7일 캐시 · 루트·분리 파일 `no-cache` · `/seed-cards.json` CORS `*`). GitHub Pages·미니앱은 읽지 않음
  - `admin.html` — 운영자 콘솔(noindex · 실서버 `admins` 권한 + RLS 보호)
  - `og-cover.png` — 링크 공유 미리보기 커버(1200×630)
  - `skins/` — 카드 스킨·캐릭터·테두리·도장 에셋 147개(webp/mp4 · r73 업적 전용 3종 + 비취 연꽃 시그니처 포함)
  - `bgm/` — 배경 음악 9곡(mp3, 이 프로젝트를 위해 새로 만든 AI 생성 인스트루멘탈)
  - `privacy.html`, `terms.html` — 개인정보처리방침·이용약관
  - `t-9k3f7m2x-coin.html` — 테스트용 코인 충전 페이지(noindex)
- **서버:** Supabase(익명 로그인) — 실패 시 로컬 저장 모드(이 기기에만 임시 저장)로 자동 폴백
- **봇 차단:** Cloudflare Turnstile(공개 Site Key · Invisible) — 익명 로그인 `/auth/v1/signup` 직전 토큰을 `gotrue_meta_security.captcha_token` 으로 전송, 로드 실패·오프라인에서는 토큰 없이 정상 부팅
- **경제 밸런스(r73):** 기본 0~10 · 에픽 25~90 · 시그니처 200~300 · 신화 600~1,000 코인 / 업적 전용 신화 3종(비매품): 「나전칠기 수묵 청룡 · 먹빛 자개」(30일 연속 출석) · 「태극 수묵 음양 기류 링」(누적 투표 1,000회) · 「황금 어보 · 매화 낙관 실」(내 질문 100표 달성) / 시그니처 「비취 연꽃 & 청화 구름 링」 250코인
- **r73.1 핫픽스(2027-01-01):** 상점 신화 카드스킨 19종(`mythic_me_01~09` · `mythic_m2_01~10`) `skins/undefined` 404 복구(`poster || img || id.webp` + 지연 로딩 가드) · ≤340px 초소형폰(320/260) 헤더 잘림 0 · 피드 카테고리 칩 터치 높이 28px · 업적 배지 6px 위 조정 · `_headers` 저장소 루트 반영
- **r74.1 모듈 분리(2027-01-01):** `index.html` 1,153,345B → 498,456B(−56.8%) — 인라인 `<style>` 362KB → `app.css`, 상점·아트 데이터 → `art-data.js`·`shop-data.js`, 차임 2종 → `sfx-pack.js`, 시드 240장 → `seed-cards.json`(비동기). 기능·디자인·데이터·저장 키·CSP 동일, 로드 실패 시 최소 폴백으로 부팅 100%
- **r74.2 통합 패치(2027-01-01):** 확정 아이콘 02 듀얼 윙 카드(NO | YES)로 PWA 아이콘 3종 교체 · manifest·sw.js 연결(head 4줄·SW 등록·Android `홈 화면에 추가` 1탭·iOS `공유 → 홈 화면에 추가` 1줄) · `_headers` CSP `worker-src 'self'` + `/sw.js`·`/manifest.webmanifest`·`/icon-*.png`·`/content-filter.js` 규칙 · `app.css` 경량 압축(362,278→309,294B, −14.7%) + 첫 화면 Critical CSS 인라인(53KB) + app.css 비차단 로드(Slow 4G FCP 4,628→460ms) · 첫 10장 황금 논쟁 질문 고정 배치(`s141,s221,s2,s168,s20,s218,s86,s226,s233,s159`, 나머지 순서·240장·ID 불변) · `칭호·나`에 `내 스킨 보기` ON/OFF 토글(기본 질문자 스킨 · OFF = 내 장착 스킨으로 통일 · `meta.skinView`, 새 저장 키 0) · `content-filter.js` 연결(질문·댓글 제출 전 검사, `시1발`/`010-1234-5678`/`https://spam.com` 차단, `시발점`/`18살` 통과)
- **광고:** 없음(No-Ad)
- **AI 제작 고지:** 일부 기본 질문·꾸미기 아트워크·배경음악은 생성형 AI를 활용해 제작했어요.

## 배포
- 대표 도메인: https://sseuktik.2sellia.workers.dev/ (Cloudflare Workers — GitHub Pages `gh-pages` 와 같은 내용)
- GitHub Pages: `gh-pages` 브랜치 루트(`/`)에서 게시 → https://2sellia.github.io/sseuktik/
- `main`과 `gh-pages`는 같은 내용으로 유지합니다. 수정 시 두 브랜치 모두 푸시: `git push origin main main:gh-pages`
- `.nojekyll` 포함(정적 파일 그대로 서빙)
- 서버 정가표(`shop_prices_seed.sql`)·노력형 보너스/업적 RPC(`r73_economy_patch.sql`)는 `sseuk-server/supabase/` 참고(운영 콘솔에서 직접 실행)
