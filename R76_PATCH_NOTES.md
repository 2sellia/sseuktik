# 슥틱(SSEUKTIK) r76 최종 마감 패치 노트 — 공유 직전 통합 마감

> 기준: r75 (`index.html` 613,938 B · `app.css` 341,832 B) → **r76** · 작성 2027-01-01 KST · 설계서 `sseuk-launch-kit/R76_FINAL_LAUNCH_SPEC.md` §0~§6
> 불변 원칙 준수: 새 `localStorage` 키 **0**(기존 `sseuk3_*` 9종 그대로, 새 상태는 `sseuk3_meta`·`sseuk3_shop` 내부) · UI 이모지 0 · 외부 CDN 0 · `index.html` 안 마케팅 링크 0 · DB/SQL 직접 쓰기 0 · `viral-kit.js`·`i18n-pack.js`·`ux-packs.js`·`quality-helpers.js`·`bundle-safety.js`·`sfx-packs-extra.js`·`privacy.html`·`terms.html` v1.2·`sponsor.html`·`campus.html`·`b2b.html`·`sponsor-report-template.html` 무수정 · `t-9k3f7m2x-coin.html` 보존(삭제 안 함).

## 최종 치수

| 파일 | 크기 | 비고 |
|---|---:|---|
| `index.html` | **578,800 B** | 예산 615,000 B · r76 코드 추가분보다 r74.6 마커를 뺀 순수 주석 정리(−45 KB)로 여유 확보 · `r74.6` 마커 46개 유지 |
| `app.css` | **344,574 B** | 예산 345,000 B · r76 블록 말미 추가 |
| `index+app.css` | **923,374 B** | 예산 960,000 B · Critical CSS 60,033 B(<65,000, subset 유지) · `@keyframes` 65개 동일 |
| `sw.js` | 7,184 B | PRECACHE 에 `sfx-packs-extra.js` 1줄 추가 · `embed.html` 미포함 |
| `_headers` | 12,236 B | `/embed.html` + `/embed`(Cloudflare `.html`→확장자 없는 307 최종 경로) 예외 블록 · `/sfx-packs-extra.js` no-cache · `/sfx-extra/*` immutable |
| `shop-data.js` | 47,649 B | 시즌 스킨 2종 + `SHOP_SFX` 5종(4팩+번들) |
| `admin.html` | 93,616 B | v2 탭 2개(공지·점검 배너 / 오탐 제보) 실연결 |
| `embed.html` | 16,261 B | `sseuk-launch-kit/embed.html` 그대로 복사(단일 파일) |

## 1. [P0] `embed.html` 실배포

- `sseuk-launch-kit/embed.html` → `sseuk-app/embed.html` (16,261 B). 단일 파일 · 외부 스크립트 0 · 서버 호출 0 · `localStorage`/쿠키 0 · 전부 `textContent` 렌더.
- `index.html` 메인 IIFE 맨 앞 1줄: `if(/[?&]embed=1(?:&|$)/.test(location.search))location.replace("embed.html"+location.search);` → r75 `viral-kit.js` 임베드 코드 주소(`/?q=…&embed=1`) 그대로 동작.
- `_headers` `/*` 블록 **뒤에** `/embed.html` 블록(실제 Cloudflare 는 `.html`→`/embed` 307 후 최종 `/embed` 로 응답하므로 동일 예외 블록을 `/embed` 에도 추가): `! X-Frame-Options` · `! Content-Security-Policy` · `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors *; base-uri 'none'; form-action 'none'` · `Cache-Control: no-cache`. 루트의 `X-Frame-Options: DENY` · `frame-ancestors 'none'` · 나머지 CSP 는 그대로.
- `sw.js` PRECACHE · 미니앱/스토어 앱 번들에서 **제외**. `index.html` S6 마케팅 링크 목록에 `embed.html` 미추가.
- 검증: 다른 출처(`localhost` 페이지 → `127.0.0.1/embed.html`) iframe 로드 · CTA `https://sseuktik.2sellia.workers.dev/?q=…` `target="_blank" rel="noopener"` · `?q=<img onerror>`·`yes` 주입 0(img 0·주입 스크립트 0·부모 `__xss` undefined) · `?q=hello&embed=1` → `embed.html?q=hello&embed=1` 리다이렉트.

## 2. [P1] r78 시즌 스킨 2종 · 타격음 4종 연결

- **시즌 스킨**: `skins/season_01_seollal.webp`(89,766 B) · `skins/season_02_valentine.webp`(87,642 B). `shop-data.js` `SHOP_SKINS` 에 900코인·`hq:true`·`mythic:true`·판매기간 KST(설날 2027-01-24 00:00 ~ 02-10 00:00 · 발렌타인 2027-01-31 00:00 ~ 02-15 00:00) 추가. `app.css` 에 `.skin-season_01_seollal`·`.skin-season_02_valentine`(`--hq-img` + accent 236,204,136 / 226,168,145). 판매기간은 `server_time` 판정(`seasonOnSale`, 체험 모드는 로컬 시각) → 기간 밖이면 **상점 신규 판매만 숨김**, 보유자 인벤토리·장착·피드·결과 표시는 유지.
- **타격음**: `sfx-extra/*.mp3` 12개(합 94,977 B) · `sfx-packs-extra.js` 로드(`sfx-pack.js` 바로 뒤) · `SSEUK_SFXP` 전역 · `ensureAudio()` 안 `preload(actx, meta.sfxPack)` · `playPop()` YES/NO 재생(버퍼 없으면 `false` → 기존 차임 폴백) · `showResult()` `stamp` · 무음 전환 시 `stop()` 2곳. 저장은 `meta.sfxPack`(없음/`default`=기존 차임) · 보유 목록은 `shop.sfx` → 새 키 0.
- **상점**: 카테고리 5번째 `타격음` 추가 · `SHOP_SFX` = 타자기 120 · 물방울 140 · 검기 180 · 오락실 140 · ALL 번들 480(4팩 전부 지급). 구매/장착(`data-eq="sfx:<id>"`)/번들 "전부 보유" 처리.
- **`_headers`**: `/sfx-packs-extra.js` `Cache-Control: no-cache` · `/sfx-extra/*` `public, max-age=604800, immutable`.
- 검증: 01-28 설날만 표시 → 900코인 구매·장착·결과 스킨 적용 / 02-05 둘 다 / 02-20 숨김(보유자 유지) / `server_time` 판정 · 검기 팩 구매 → 다음 스와이프 `play('katana','yes')`·결과 `play('katana','stamp')` · 번들 4팩 지급 · 장착 교체 · `meta.sound=false` 무음 유지.

## 3. [P1] `admin.html` v2 실연결 — 원격 공지 배너 · 금지어 오탐 제보

- **앱 배너**: 부팅 직후 + 60초 간격 `api_active_notices()`(서버 모드만). `items` 0건이면 DOM 미생성(0줄). `severity` info=골드 · warn=앰버 · critical=레드 1줄 `#noticeBar`, `kind="maintenance"` 면 "점검 중 · " 접두 + `remaining_seconds` 분 표시. 닫기 1탭 → `meta.noticeDismissed`(최근 10개) 저장, 같은 공지 재노출 0.
- **SQL 미적용 폴백**: `PGRST202`·`does not exist`·404 → `adminSqlOff=true` · 배너 0줄 · 오탐 버튼 숨김 · 콘솔 에러 0.
- **오탐 제보**: 질문 올리기(`#postAppealBtn`) · 댓글(`#cmAppealBtn`) · 질문 수정(`#qeAppealBtn`) 금지어 차단 안내에 `오탐 제보` 1탭 버튼. `content-filter.js` 판정값 그대로 `api_submit_filter_appeal(p_blocked_text, p_code, p_rules≤12, p_surface, p_note:'')` · 0.3s 디바운스 1회 전송. 성공 "제보 완료 · 확인 후 필터를 조정할게요" · 실패 매핑 `AUTH_REQUIRED`→서버 연결 안내 · `RATE_LIMITED`→"오늘은 이미 5건 제보했어요" · `PGRST202`→"지금은 제보를 받을 수 없어요" + 버튼 숨김 · `ALREADY_SUBMITTED`→"이미 제보한 내용이에요".
- **admin.html**: `#viewApp` 상단 3탭(신고 처리 / 공지·점검 배너 / 오탐 제보). 공지 목록·발행(문구 1~120자 · kind 2값 · severity 3값 · 기간/시작 칩 + 앱 배너 미리보기)·일시중지/재개·종료, 오탐 큐(상태 칩 open/accepted/rejected · 카운트 · 관리자 메모 ≤200자 · 오탐 인정/기각) 실RPC 6종 연결 · 처리 후 목록 재조회 · 요청 중 disabled · 모든 버튼 `type="button"`. 목업 데이터 0.
- 신규 RPC 호출은 `Server.rpc86(...)` 별칭 경유 → 기존 `Server.rpc("…")` 리터럴 목록·r75 테스트 불변.
- 검증: 배너 info/warn/critical·점검 남은 분·닫기 후 새로고침 유지 · 0건 0줄 · SQL 미적용 폴백 · 질문/댓글 제보 2연타→1회·body 코드/규칙/surface · 실패 3매핑 · admin 발행 검증/발행/일시중지/오탐 인정·목록 재조회·SQL 미적용 안내.

## 4. [P2] 협찬 질문 전용 브랜드 테두리 · 도장 슬롯

- 데이터는 기존 r72 필드(`is_sponsored` · `sponsor_name` · `sponsor_reward` · `sponsor_ends_at`)만 사용(새 컬럼 0). 적용 조건 `is_sponsored && !ended`(종료 시 자동 해제).
- `.card.sp-brand` · `.fcard.sp-brand` · `.result-pop.sp-brand` · `.fr-card.sp-brand`: `box-shadow: inset 0 0 0 1px rgba(229,200,142,.62), inset 0 0 0 4px rgba(7,7,12,.9), inset 0 0 0 5px rgba(229,200,142,.28), 0 10px 26px rgba(0,0,0,.22)` + `border-top-color` 골드 · 사용자 선택 스킨(`--hq-img`) 그대로 유지.
- 결과 카드 우상단 `.sp-seal`(34px 원형 · 골드 1px 링 · `sponsor_name` 앞 1~2자 또는 `[협찬]` · `top:10px;right:74px`) — 기존 결과 도장(YES/NO 씰, `right:10px` 58px)과 겹치지 않음.
- 공유 PNG(720×720): 활성 협찬이면 `[협찬] 브랜드명`(14자 상한) + 골드 이중 헤어라인·4모서리 셰브론. 친구 비교 링크 `?q=` payload 에 `sp:{n}` 선택 포함 → 친구 비교 카드 `.fr-card.sp-brand` + `.sp-seal`.
- 종료 협찬: 테두리·도장 제거, `[협찬]` 배지·`+코인` 기존 로직 유지.
- 검증: 피드·덱·결과·친구 비교 캡처(`/workspace/sseuk-r76-sponsor-seal-check.png`) · 일반 질문 클래스 0 · 종료 카드 `data-ended=1`·sp-brand 없음·seal hidden · 320px 넘침 0.

## 5. [P0] 공통 마감 4종

- **`<button type="button">`**: `index.html` 231개 · `admin.html` 55개 전수 점검 → type 누락 0.
- **0.3s 디바운스 `lockBtn(btn, fn, ms=300)`**: 클릭 즉시 `disabled` + `aria-busy="true"`, 300ms 뒤 또는 서버 응답 후 해제. 적용 `#acctDelGo`(응답 즉시 해제·실패 후 재시도 가능) · `#qeSave` · `#qdGo` · `#passStart` · `#passAgain` · `#repHideBtn` · `#btnSendCm` · `#btnCopyShareTxt` · 상점 구매/번들 · 오탐 제보 3버튼 · `#bootRetryBtn`. r74.6 `#btnSubmitPost` 자체 800ms 잠금은 그대로.
- **오류 대기 화면 `#bootError`**: 부팅/서버 재시도 3회 연속 실패 시 전체 화면 카드 "잠시만요, 다시 불러오는 중이에요" + `다시 시도`(`type="button"`, `aria-label="다시 시도"`) + 오프라인 1줄(`navigator.onLine===false`). 성공 시 `failN=0`·카드 숨김·로비 정상 복귀.
- **키보드 가림 방지**: `visualViewport` resize/scroll + `focusin` 구독 `vvFix()` → 가려진 입력칸 `scrollIntoView({block:'center'})`, 시트 확인 버튼도 가리면 `nearest`, reduced-motion 은 `behavior:'auto'`. `app.css` `@supports(padding:max(0px))` 로 `.sheet` 하단 `padding-bottom:max(14px, env(safe-area-inset-bottom))`.
- 검증: 2연타→댓글 1개 · 부팅 1/2/3회 실패→카드·오프라인 줄·복귀 · visualViewport 240px→`scrollIntoView(center, smooth/auto)`·safe-area 14px · 320px 넘침 0.

## 6. 테스트 결과

| 스위트 | 결과 | 비고 |
|---|---|---|
| `tests/test_r76.py` | **45/45 PASS** | 정적 8 + Playwright 37 (embed 2·배너 5·제보 4·시즌 4·타격음 5·협찬 4·admin 5·디바운스 1·부팅오류 1·키보드 1·320px 1·콘솔 1) |
| `tests/test_r75.py` (무수정) | **39/39 PASS** | 회귀 0 |
| `tests/test_r746.py` | 33/34 | `R3b` 1건만 차이: 2027-01-01 현재 시즌 판매기간 전이라 설날·발렌타인 2종이 상점 "살 수 있는 것만" 카운트에서 숨겨져 68(기대 70) — **의도된 시즌 게이트**. 판매기간(01-24~)에는 70으로 일치 |
| 정적 | PASS | 예산·치수·`<button>` type 0·마케팅 링크 0·새 LS 키 0·모듈 해시 9종 불변·CSP/robots 루트 불변·`node --check` 5종·i18n 239 checks·viral-kit 428/428 |

- 영구 스크린샷: `/workspace/sseuk-r76-embed-check.png` · `/workspace/sseuk-r76-sponsor-seal-check.png` (직접 검수 완료).
- 라이브 스모크: 루트·신규 자산 바이트 일치 · `/embed.html` 200 + `frame-ancestors *` · `/sfx-extra/*.mp3` 200 · 루트 `X-Frame-Options: DENY` 유지 — 배포 직후 `live_smoke_r76.py` 로그 참조.

## 7. 배포 세트 (Workers `sseuktik.2sellia.workers.dev` + gh-pages `sseuk/` 동일)

`index.html` · `app.css` · `sw.js` · `_headers` · `shop-data.js` · `sfx-packs-extra.js` · `sfx-extra/*`(12) · `skins/season_01_seollal.webp` · `skins/season_02_valentine.webp` · `embed.html` · `admin.html` (+ `t-9k3f7m2x-coin.html` 기존 그대로 보존)

- 스토어·미니앱 번들 제외: `admin.html` · `embed.html` · `admin-v2-preview.html` · `sponsor*.html` · `campus.html` · `b2b.html` · `sfx-extra/`.

## 8. 운영자 대기 (코드가 SQL 안 씀 · 0건)

1. **`sseuk-server/supabase/admin_notices_v1.sql` 실행** — 미적용이어도 앱은 정상(배너 0줄·제보 버튼 숨김). 적용 후 `admin.html` 공지·점검 배너 / 오탐 제보 탭 사용 가능.
2. **시즌 스킨 가격(900?)·판매기간 확정** → `shop_prices_seed.sql` ①행, 종료 뒤 ②비매품 업데이트.
3. **타격음 팩 가격(120/140/180/140·번들 480) 확정** → 서버 상점 시드 반영.
4. **`sseuk-sfx-packs-preview.mp3` 사람 청감 1회 확정.**
5. **Cloudflare 캐시 purge · 미니앱 `seen` 갱신** (배포 후).
