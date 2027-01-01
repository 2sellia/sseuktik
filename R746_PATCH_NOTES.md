# 슥틱 r74.6 패치 노트 (2027-01-01)

기준본: r74.5 (`index.html` 568,290B · SHA-256 `7ae30b08…` · 커밋 `f0dc46f`) · `app.css` 321,797B
배포: `2sellia/sseuktik` `main` = `gh-pages` (r74.6 통합) · 미니앱 `fe216378-87d7-46ed-bde6-5ad6aae47b96` 갱신
결과물: `index.html` **593,010B**(+24,720 · Critical CSS +997 포함) · `app.css` **331,676B**(+9,879 · r74.6 블록 9,879B) · Critical CSS **57,368B**(+997, 재추출) · `sw.js` 7,008B(모듈 3종 프리캐시) · **DB/SQL 쓰기 0** · **새 저장 키 0** · **온리 스와이프 유지**
신규 동봉: `ux-packs.js` 45,311B · `quality-helpers.js` 25,078B · `bundle-safety.js` 22,523B · `privacy.html`·`terms.html` **v1.2(2027-01-01)**

## 1. 3대 모듈 통합 (기존 독립 모듈 3종, 100% 로컬 계산 · 서버 호출 0)

로드 순서: `art-data → shop-data → bundle-safety → sfx-pack → content-filter → ux-packs → quality-helpers →(본문 IIFE)`.
본문에서 `const UXP = window.SSEUK_UX_PACKS || null, QH = window.SSEUK_QUALITY || null, EXT = window.SSEUK_EXT || null;` — 모듈이 없으면 각 기능만 조용히 숨김(부팅 영향 0).

### ① `ux-packs.js` (`SSEUK_UX_PACKS`)
1. **질문 올리기 `1초 예시 칩`** — `#postQuickChips`: 선택한 카테고리(소비·연애·직장·인간관계·일상)의 예시 질문 3개(`quickChipsFor`), 1탭에 질문·YES/NO 라벨 초안 완성. 카테고리를 바꾸면 칩 3종도 자동 교체.
2. **피드 상단 `지금 기분 1탭 #칩`** — `#moodBar`: `#퇴근각 #새벽감성 #탕진잼 #연애고민 #팩폭원함` 5종(`moodChips`·`moodChipsForText`). 1탭 필터, 다시 탭하면 해제. 선택은 `meta.ux.mood`(새 키 0).
3. **`오늘의 1줄 논쟁` + KST 자정 카운트다운** — 피드 최상단 `#dailyDebate`(`dailyDebate.forDate`)·`#ddTimer`("다음 논쟁까지 HH:MM:SS" = `countdown`). 1초마다 갱신, KST 자정이 지나면 새 논쟁으로 자동 교체(30일 순환).
4. **`오늘의 1줄 시즌 배너`** — 로비 최상단 `#seasonBanner`(`seasonBanners.pick` KST 조건 → 없으면 fallback · `format`으로 `{year}` 치환). 2027-01-01 = 새해(`newyear`).
5. **궁합 `극과 극` 웃긴 멘트** — 궁합 결과에 `#mtHumor`(`matchCopy.pick(pct, seed)` 4구간×3변주). 0~30% = "극과 극" 변주의 제목·한 줄 멘트, 강조색 `--mt-accent`.
6. **`100장 Wrapped` 성향 타이틀** — 100장째 투표 순간 1회 `#wrappedModal`(`wrappedTemplates.pickTitle` 5티어 · `wrapped100.metrics` 5지표 · 공유 문구). `meta.ux.wrapped100Seen`. 칭호·나 대시보드에도 `성향 타이틀 [티어]` 표기. *(선택형 MBTI 통계는 이번 회차 미사용 — 기본 OFF 항목 · 추후 r75~79)*

### ② `quality-helpers.js` (`SSEUK_QUALITY`)
1. **`normalizeQuestionText()`** — 올리기 제출 직전 공백·빈 줄·보이지 않는 문자·줄 수(3줄) 도배 자동 정리 후 저장.
2. **`suggestPunchyLabels()`** — 본문을 보고 `주제 추천 · 소비/연애/직장/일상` + `찰진 라벨 · 지른다 / 참는다` 1탭 적용 버튼(`#postSug`). 직접 쓴 라벨이면 추천 없음.
3. **`formatShareText()`** — 결과 도장 모달의 `#shareHook`과 공유 문구 맨 앞에 2줄 훅: 기본 `이거 나만 이렇게 생각해?`, **47~53%면 `지금 50:50 초박빙! 당신 한 표로 뒤집혀요`**.
4. **설정(칭호·나) `버그 제보` 1탭 자동 첨부** — `#bugCard`: `buildBugReportMailto`로 오류 1줄·화면·기기·UA·페이지를 자동으로 채워 `→ 2sellia@naver.com` 메일 앱 열기 / 내용 복사.
5. **일요일 18시+ `이번 주 내 성향 리포트 도착!` 종모양 예고** — 알림 센터(`buildNotices`)에 `weekly:YYYY-Www`(`checkWeeklyReportNotice`). 탭하면 `meta.ux.weeklySeen` 저장 후 칭호·나로 이동. 일요일 18시 전·평일에는 표시 0.

### ③ `bundle-safety.js` (`SSEUK_EXT`)
1. **상점 최상단 `신화 풀세트 3종 번들(-10%)`** — `#shopBundles`: 나전칠기 동양 세트(3,130→2,820) · 다크 에너지 세트(2,940→2,650) · 골드 소버린 세트(3,110→2,800). `bundlePrice(보유)`로 **보유 아이템 정가 차감 견적** 자동 계산(예: 스킨 보유 시 2,150→1,940). 1탭 구매 → 미보유(`missingIds`)만 지급·장착, 전부 보유 시 `.done`. *서버 모드에서는 기존 `api_spend_coins` 검증 없이 차감하지 않도록 번들 결제를 잠시 막고 개별 구매 안내 (DB 쓰기 0 유지).*
2. **`formatVoteCount()`** `1.2천`/`1.2만` — 피드 카드 참여 수(예: 12,400 → `1.2만명`).
3. **`formatCoins()`** `1,000` 콤마 — 상점 가격·번들·보유 코인.
4. **닉네임 옆 `주사위 1버튼`** (`generateRandomNickname`) — 칭호·나 프로필 `#nickRoll`: 1탭에 랜덤 닉네임(625조합 · 6~10자 · 금칙어 0) → `meta.nick`.
5. **`checkStoreSafety()` (`12+` 안전)** — 피드 기본 정렬에서 `hold`(성인·성적) 카드는 맨 뒤, `soft`(자극·과음)는 그 다음으로 노출 완화(차단 아님 · 검색·다른 정렬에는 미적용).

## 2. 초경량 마감 7묶음
1. **`<meta name="theme-color" content="#07070c">`**(기존 유지 확인) + **`-webkit-tap-highlight-color: transparent`** + **가로/태블릿 `max-width: 430px` 중앙 프레임** (`@media (min-width:480px){.app{max-width:430px}}`).
2. **올리기 마감** — `32 / 90` 글자 수 카운터(80자+ 경고색), 본문 키워드 주제 자동 추천, 금지어 걸릴 때 사유 1줄 힌트(`#postHint`), **`0.8초` 중복 제출 방지 잠금**(`data-lock`·aria-disabled).
3. **투표 직후 `되돌리기` 2초 골드 링** — 덱 `#btnUndo`(피드 퀵 투표는 스낵바 `#qvUndoBtn`)에 `undoRingPulse` 0.62s 무한 펄스, 2초 뒤 자동 해제. prefers-reduced-motion이면 애니메이션 없음.
4. **신고 완료 즉시 카드 회색 접힘** — 피드 카드가 `.fcard-fold`(`grayscale(1)`)로 접히며 `숨긴 질문이에요 · 되돌리기 3초` + 되돌리기 버튼(탭 → 복원), 3초 지나면 목록에서 사라짐.
5. **안드로이드 뒤로 가기** — 모달·시트를 열 때 `history.pushState({sseukBack})`, `popstate`에서 열린 것 1장씩 닫기(신고·동의·콤보 시트·카테고리 드로어 포함). **같은 탭 재탭 → 최상단 스크롤 복귀**(재렌더 없음).
6. **약관 모달 `버전 v1.2 · 시행일 2027-01-01`** (이용약관·개인정보처리방침·운영정책 = `privacy.html`·`terms.html` v1.2와 100% 일치 · 약관에 "계정·데이터 삭제" 항목 신설) + **복사 버튼 `복사 완료!` 1.5초 상단 필**(문구·링크·궁합 링크·백업 코드·제보 내용 공통) + **`sw.js` 프리캐시에 `ux-packs.js`·`quality-helpers.js`·`bundle-safety.js` 추가**.
7. **상점 `살 수 있는 것만` 1탭 필터** — `#shopBuyBtn`(내 보관함 옆, 초록 계열): 미보유·비매품 제외·가격 ≤ 보유 코인만 모아 보기. 카테고리 탭·다른 필터를 누르면 해제.

## 검증
- r74.6 신규 `tests/test_r746.py` **34/34 PASS** (정적 6 + 브라우저 28): 모듈 파일·구문(node --check 5종)·Critical CSS 재추출 동기화(`style_diffs` 0 @390·320, full-vs-critical 픽셀 diff는 r74.5와 동일 노이즈 20/65px) · 안전 불변(새 저장 키 0 · RPC 목록 r74.5와 동일 · 온리 스와이프) ·
  R1 올리기(예시 칩 3종·탭 완성·카테고리 교체 / 82자 `.warn` 경고색 / 주제 추천·찰진 라벨 적용 / 빈 줄 4개 정리 저장 / 0.8초 잠금 / 금지어 힌트·입력 시 숨김) ·
  R2 피드(오늘의 논쟁 팩 1:1·타이머 감소 / 기분 #칩 5종 필터·해제·전원 키워드 매칭 / 12+ 안전 정렬 pSafe 0 < pSoft 242 < pHold 243 / `1.2만명`) ·
  R3 로비 시즌 배너(newyear·2027년 첫 선택) · 번들 3종 견적(1,940·2,650·2,800) · 다크 에너지 구매(5,000→2,350·4종 지급·장착·완료) · 동양 세트 보유 차감 구매(→410·중복 0) · 살 수 있는 것만 68종(기대 68·전 타일 조건 통과·탭 복귀 해제) · `5,000 코인` ·
  R4 되돌리기 골드 링(undoRingPulse·2.3초 뒤 해제) · 100장 Wrapped(균형 장인·5지표: YES 100%·다수파와 53% 일치·동의 14%·1연속) · 뒤로 가기 4종(올리기·약관·알림·카테고리 드로어) · 재탭 최상단 · 신고 접힘(3초 카운트다운·되돌리기 복원·3초 뒤 소멸) ·
  R5 닉네임 주사위 2회(6~10자 한글·meta.nick) · 버그 제보(mailto:2sellia@naver.com·r74.6·390×844 자동 첨부) · 약관 3탭 v1.2 문구 ·
  R6 공유 훅(`지금 50:50 초박빙!`·`복사 완료!` top 4px 1.5초) · 궁합 0% 극과 극 멘트(polar_1) · 주간 리포트(일요일 18:30 KST `weekly:2026-W53` 종아이콘·탭 후 weeklySeen / 17:30 없음) ·
  R7 320px 넘침 0 · reduced-motion(링 애니메이션 none).
- 회귀: r74.5 `tests/test_r745.py` **21/22 PASS** — 유일한 실패는 r74.5 테스트의 옛 크기 예산(570KB/325KB/895KB)이며 기능 17건은 전부 PASS(의도한 문구 2줄은 r74.5 앵커 그대로 보존).
- 크기 예산(r74.6): `index.html` 593,010B(≤595KB) · `app.css` 331,676B(≤334KB) · 합계 924,686B(≤928KB) · Critical 57,368B(<60KB, 모든 규칙 `app.css` 부분집합).
- 보안 불변: 새 localStorage 키 0(`sseuk3_*` 9종 그대로 · `meta.ux`·`meta.nick` 모두 `sseuk3_meta` 내부) · 서버 RPC r74.5와 동일(DB/SQL 쓰기 0) · 온리 스와이프 유지(NO/YES 컨트롤 그대로 · ✕/○ 버튼 0).

## 라이브 · 미니앱 검증 (2027-01-01)
- 라이브 스모크 `live_smoke_r746.py` **8/8 PASS** — `https://sseuktik.2sellia.workers.dev/` 해시가 로컬과 100% 일치(index `3167263b604e1101` · 593,010B · app.css 331,676B · sw.js · ux-packs.js · quality-helpers.js · bundle-safety.js · privacy.html·terms.html v1.2 · manifest, 전부 200) · CSP 유지(worker-src 'self' · default-src 'self' · frame-ancestors 'none') · 390 첫 화면 모듈 3종 로드(UXP·QH·EXT)+시즌 배너 newyear · 피드 오늘의 논쟁 dd030+타이머+기분 #칩 5종+240장 · 상점 번들 3종 견적 2,820/2,650/2,800 · 올리기 예시 칩 3개·19/90·주제 추천·찰진 라벨 · 약관 v1.2 · 320px 넘침 0 · 4xx/JS/CSP 에러 0 (읽기 전용 — 투표·글쓰기 0).
- 미니앱 `fe216378-87d7-46ed-bde6-5ad6aae47b96` 갱신 완료(80파일 상한) — 페이지 = 로컬 r74.6 index 와 동일 해시(`3167263b…`, pull 로 확인). **`ux-packs.js`·`quality-helpers.js`·`bundle-safety.js` 3종 모두 번들 포함**(79파일 · 스킨 68종 포함 · 이전 회차 대비 테스트 파일 제외). 미니앱은 네트워크가 막혀 있어 모듈 3종이 반드시 번들에 있어야 하므로, 80파일 상한 안에 들어가도록 `sseuk-app` 폴더의 테스트·미사용 파일과 스킨 일부(70종)를 잠시 빼고 업로드 후 원상 복구했습니다(로컬 파일 해시 그대로).

## 남은 확인
- 서버 모드에서 번들 결제는 아직 잠금(개별 구매 유도) — 서버 번들 RPC(`api_spend_coins` 확장)는 별도 SQL 회차 필요.
- 실기기에서 Wrapped 시트 스크롤·뒤로 가기 스택(모달 2장 겹침) 확인 권장.
- 선택형 MBTI 통계(`mbtiStats`)는 이번 회차 미노출.
