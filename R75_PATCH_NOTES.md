# 슥틱(SSEUKTIK) r75 패치 노트 — 안전장치·밸런스 100·바이럴 키트·한·영·일 i18n 대통합

작성: 2027-01-01 (KST) · 기준 문서 `R75_MASTER_SPEC.md` §0~§11
커밋: `2sellia/sseuktik` `main` = `gh-pages` = `ddf18f2` (r75 본체) + 본 노트 커밋

## 1. 한눈에 보는 결과

| 항목 | 결과 |
|---|---|
| 정적 S1~S7 + Playwright 30 + 콘솔 청정 R3 | **39/39 PASS** (`tests/test_r75.py`) |
| r74.6 회귀 (스냅샷 3건만 r75 값으로 갱신) | **34/34 PASS** (`tests/test_r746.py`) |
| `i18n-pack.test.js` | **239 checks PASS** (키 276 · ko/en/ja 대칭 828문자열) |
| `viral-kit.test.js` | **428/428 PASS** |
| 라이브 스모크 L1·L2·L3·L3b | **4/4 PASS** (`live_smoke_r75.py`, workers.dev) |
| 라이브 루트 해시 | `e79e12bff9394e6b…` (613,938 B) == 로컬 `index.html` |
| 미니앱 `fe216378-87d7-46ed-bde6-5ad6aae47b96` | 갱신 완료 · pull 바이트 == 로컬 index.html · 번들 **i18n-pack.js · viral-kit.js 포함(72파일)** |
| DB/SQL 직접 쓰기 | **0건** (운영자 대기 — §6) |

## 2. 치수(예산)

| 파일 | 크기 | 상한 |
|---|---|---|
| `index.html` | **613,938 B** | ≤ 615,000 |
| `app.css` | **341,832 B** | ≤ 345,000 |
| index + app.css | **955,770 B** | ≤ 960,000 |
| Critical CSS 인라인 | **60,033 B** (규칙 408 · keyframes 66 · app.css 부분집합 100% · 신규 keyframes 0) | < 65,000 |
| `sw.js` | 7,095 B | ≤ 9,500 |
| `_headers` 최장 줄 | ≤ 2,000자 | ≤ 2,000 |

> r75 추가분(+HTML 모달 5종·JS 약 39KB·data-i18n·상단 로더)만으로 651KB 가 되어 예산을 넘었기 때문에, r74.6 전례대로 **의미 변화 0 의 압축**을 두 단계로 적용했다: ① `compact.py` — HTML·인라인 IIFE 줄 앞 들여쓰기 제거(문자열·템플릿·정규식 상태 추적, 템플릿 리터럴 줄 앞 공백만 제거 — `white-space:pre*` 를 쓰는 `.sh-hook`(textContent)·`.vcode`·`.vcap`(단일행 템플릿)은 영향 0) + 비앵커 코드 주석 제거 ② `squeeze.py` — 코드 모드 `;`/`{`/`}` 직후 개행 제거 + r74.6 주석을 42회까지만 유지. 압축 후 `node --check`·r74.6 34/34·r75 39/39 통과.
> Critical CSS 는 로비에 새로 들어온 밸런스 카드(+이제 로비에 처음 등장한 `.btn-main`/`.btn-sub`) 관련 규칙 23개가 늘어 57,368 → 60,033 B.

## 3. 구현 요약

### [A] 스토어 필수 안전장치
- **내 계정·데이터 완전 삭제**: 약관·정책 시트 > `내 기기 관리` 탭 하단 `#acctDelZone`(`내 계정·데이터 완전 삭제` 버튼 `#btnAcctDelete` · 서버 모드에서만 활성) → `#acctDelModal`(`DELETE` 정확 입력 시에만 `#acctDelGo` 활성) → `Server.rpc("api_delete_my_account", { p_confirm: "DELETE" })` **정확히 1회**(다른 값은 절대 전송 안 함). 성공(`ok:true`): `sseuk3_*`·`sseuk_srv_*` 전부 삭제 · 세션/피드/캐시 초기화 · 모달 `data-done="1"` + “삭제 완료 · 새 익명 계정으로 다시 시작해요 + 익명화한 질문/댓글 수” + `#acctDelDoneBtn` · 토스트 “계정과 데이터를 삭제했어요”. 실패 매핑: `AUTH_REQUIRED`→auth · `INVALID_INPUT:confirm`→confirm · `PGRST202`(e.code 포함)/`does not exist`/`42501`/`permission denied`→unavailable(문의 `2sellia@naver.com`) · 그 외/네트워크→network. 실패 시 로컬 키 유지·입력 유지·재시도 가능. 체험 모드: 버튼 disabled(`data-srv="0"`) + “체험 모드예요 · 서버에 연결되면 계정 삭제를 할 수 있어요”.
- **이 기기 기록 초기화 2탭**: `#btnLocalWipe` — 1탭 `data-arm="1"` “한 번 더 누르면 초기화돼요”(3초 자동 해제) → 2탭 `sseuk3_*`/`sseuk_srv_*` 전부 삭제 후 `location.reload()`.
- **신고 3회 자동 임시 숨김 문구 3곳**: `applyServerUi` 의 `#repNote` · `openReport` 서버 분기 · 정적 `#repNote` 모두 “서로 다른 3명이 신고하면 자동으로 숨겨져요” 포함으로 통일. 댓글 신고 `hidden:true` 시 `api_comments` 재조회 → 목록 즉시 제거(카드 신고는 기존 `api_feed` 재조회 유지).
- **0표 내 질문 수정/삭제**: `칭호·나 > 내 질문` 카드에 `✎ 수정`(`[data-mq-edit]`)·`삭제`(`[data-mq-del]`). 잠금 판정 = `qLocked[id]` || (서버: `state==="closed" && total>0`) || (로컬: 내 표 수 > 0) → 둘 다 `disabled` + `data-locked="1"` + 칩 “표 모임 · 잠김”. `#qEditModal`(본문·부연·카테고리 5·YES/NO 라벨 프리필, 90자 카운터, 바뀐 필드만 `api_edit_my_question` 로 전송, 로컬은 `sseuk3_posts` 갱신) · `#qDelModal`(**서버 질문만** — 안내에 댓글 수·0표 조건·되돌릴 수 없음 → `api_delete_my_question {p_question_id}` → `Server.dropCard` → 토스트 “질문을 삭제했어요 · 댓글 N · 신고 M 함께 정리”). `HAS_VOTES` → 잠금+토스트 “표가 모여서 수정/삭제할 수 없어요 · 결과 조작 방지를 위해 잠겼어요”.
- **AI 고지 1줄 통일**: `꾸미기 아트워크 일부와 배경음악은 생성형 AI로 제작했어요.` — `#docAiNote`(약관 시트 하단) · `privacy.html` · `terms.html` · `i18n-pack.js terms.aiNote{ko,en,ja}` 4곳 동일(ko 100% 원문).
- 약관 §6 · 개인정보 §7 문구를 실제 버튼 이름(“내 계정·데이터 완전 삭제”, `DELETE` 입력)과 정합. 앵커 `<h3>6. 계정·데이터 삭제</h3>` 유지.

### [B] 밸런스 게임 100 (`BALANCE_GAME_100.json` 무수정 사용)
- 로비 `#balRoomCard`(팩 칩 5: 전체·소개팅·커플·찐친·극한 + `밸런스 방 들어가기` + `1폰 돌리기`). JSON 은 `BALANCE_GAME_100.json` → 실패 시 `https://sseuktik.2sellia.workers.dev/BALANCE_GAME_100.json`(CORS `*`) 2단계, 100건·`bg\d{3}`·`" vs "` 검증 후에만 활성. 실패 시 카드 숨김·앱 정상.
- 전용 방 `밸런스`(`roomLabel` “밸런스 100 [· 팩] [· 매운맛]”, `getScopeCards` 특례) — 피드·전체 방·다른 방과 완전 격리(피드에 bg 카드 0, 전체 방 240장 그대로).
- 덱 `#balBar`: 팩 5칩(전체·소개팅·커플·찐친·극한) + `1폰 돌리기` + 매운맛 4칩(전체·순한·중간·매운). 선택은 `meta.balPack`/`meta.balSpice`(기존 `sseuk3_meta` 내부 · 새 키 0)에 저장·복원.
- **1폰 돌리기 `#passModal`** 5뷰: 설정(팩·매운맛·인원 2~8·이름·5/10문항) → 핸드오프(“N번 차례 · 이름”) → 스와이프(`#passCard` — 버튼 0, 포인터 드래그 70px 또는 ≥24px & ≥0.5px/ms, ←/→ 키, `data-bar` 도장 A/B, reduced-motion 시 즉시) → 공개(67%/33% 바·멤버별 선택 칩) → 케미 요약(일치율·`UXP.matchCopy.pick(pct, 라운드*7+인원)` 제목/멘트·만장일치 N·의견 갈린 M·가장 자주 통한 멤버). **localStorage·서버·코인·votes 0**(전후 스냅샷 동일 검증).

### [C] 바이럴 키트 (`viral-kit.js` 무수정 사용)
- 결과 도장 모달 `#shareModal` 에 `#shareKitRow` 3버튼(QR 코드 · 임베드 코드 · 숏폼 대본) — `preview:true`(상점 미리보기) 또는 모듈 미실패 시 숨김.
- `#viralModal` 3탭: **QR** (`generateQrSvg(BASE_URL,{ecc:"M",size:300})` → `#viralBody svg[data-qr-version]` · `data-qr-url` · “이미지로 저장(SVG)” blob 다운로드) · **임베드** (`buildEmbedSnippet` → `<pre class="vcode" id="viralCode">` · 복사) · **숏폼** (`buildShortformScript` 15초 4구간 `fullText` + 캡션 + 해시태그 · 결과 % 있을 때만 수치 · 복사). 복사는 `navigator.clipboard` → `copyText` 폴백 → `copyDone()`. 생성 실패 시 `data-err="1"` + 버튼 disabled.
- 로더: `i18n-pack.js` → `viral-kit.js` 를 인라인 IIFE 앞에 연속 배치 + `document.write` 절대 URL 폴백(`workers.dev`). CSP `script-src` 에 `https://sseuktik.2sellia.workers.dev` **1토큰 추가**, `_headers` `/BALANCE_GAME_100.json`(CORS `*`, no-cache) 블록 추가. `sw.js` PRECACHE 에 두 모듈 추가.

### [D] 한·영·일 i18n (`i18n-pack.js` 무수정 사용)
- `meta.lang` = `""`(자동) / `ko` / `en` / `ja` (기존 `sseuk3_meta` 내부). 자동 = `navigator.language` → ko/en/ja, 그 외 ko. `#langChips` 4칩(자동·한국어·English·日本語)은 `칭호·나` 하단 · `html[lang]` 동기 · 토스트 3언어.
- 고정 크롬 15섹션 연결: 하단 탭 5 · 방 5(이름/설명) · 주제 5(이름/설명) · 도움말 · 동의 시트 · 댓글 시트 · 공유 시트 + 키트 3버튼 · 신고 시트 · 알림 센터 · 피드 더보기 · 백업 모달 · BGM/효과음 줄 · 약관·정책(3줄 요약·탭 4·AI 고지) · 설정(칭호·나) — `data-i18n` / `data-i18n-rich`(`<b>`·`<kbd>` 보존, dataset.koHtml/koTxt 복원) / `data-i18n-ph` / `data-i18n-aria`.
- **lang=ko 기본 문구 100% 보존**(`T(key, ko)` 는 ko 일 때 항상 원문 인자 반환 · data-i18n 은 dataset.ko 복원). 키 누락 시 원문 폴백.

### [E] 배포 정리
- `sponsor.html` · `campus.html` · `b2b.html` · `sponsor-report-template.html` 각각 `<meta name="robots" content="noindex,nofollow" />` 1개 — 웹(workers.dev·gh-pages)에 포함(이전엔 404였음 → 이번 r75 에서 공개), 스토어·미니앱 번들 제외.
- `index.html` 안에 마케팅/운영 페이지 링크 0. `STORE_REVIEW_AND_FAQ.md`·`RELEASE_CHECKLIST.md` 에 b2b.html·noindex 기록 추가.
- `art-data.js`: `share` 아이콘 1개 추가(공유 키트 제목용).

## 4. 변경 파일 (배포 세트 22종)

`index.html` · `app.css` · `sw.js` · `_headers` · `manifest.webmanifest` · `art-data.js`(+share 아이콘) · `i18n-pack.js`(terms.aiNote 3언어만 교체) · `viral-kit.js`(무수정) · `BALANCE_GAME_100.json`(무수정) · `seed-cards.json` · `shop-data.js` · `sfx-pack.js` · `content-filter.js` · `ux-packs.js` · `quality-helpers.js` · `bundle-safety.js` · `skins/`(149) · `icon-180/192/512.png` · `privacy.html` · `terms.html` · `sponsor.html` · `campus.html` · `b2b.html` · `sponsor-report-template.html`
문서: `STORE_REVIEW_AND_FAQ.md` · `RELEASE_CHECKLIST.md` · `R75_PATCH_NOTES.md` · 테스트 `tests/test_r75.py` · 스냅샷 갱신 `tests/test_r746.py`(S3 치수 · S4 RPC +3 · S5 sw PRECACHE 앵커)
무수정 확인: `privacy.html`·`terms.html` 은 이전 r74.6 에서 이미 v1.2 완료(변경 0) · `ux-packs.js` 45,311 · `quality-helpers.js` 25,078 · `bundle-safety.js` 22,523 · `seed-cards.json` · `skins/` 내용 변경 0.

## 5. 검증 상세

- **정적 S1~S7**: 스크립트 순서/폴백, LS_* 9종·RPC 고유 13→16(+`api_delete_my_account`·`api_edit_my_question`·`api_delete_my_question`), 용량/부분집합, CSS 앵커 20+reduced-motion, AI 1줄 4곳 일치, robots/링크 0, node --check 5종 + 단위 테스트.
- **A1~A5**: 체험 모드 관리탭 · 기기 초기화 2탭(즉시 키 0 → 재로드 기본 로비) · 서버 모드 모달(DELETE 정확 입력) · 성공(요청 1회·키 0·완료 카드) · 실패 4종 매핑/재시도/뒤로가기 리셋.
- **M1~M7**: 신고 3회 문구 3곳 · 카드/댓글 hidden 재조회 · 서버 수정 프리필·성공 · `HAS_VOTES` 잠금 · 서버 삭제 확인(취소 RPC 0) · 마감 질문 표 유무 잠금 · 로컬 0표 수정(RPC 0).
- **B1~B7**: 로비 카드 · 방/필터 · 커플 25 → 중간 맛 9 · 저장/복원 · 투표 격리 · 1폰 돌리기 완주(3명·5문항·67%·matchCopy 일치) · 무저장 · JSON 실패 폴백.
- **V1~V5**: 키트 진입/미리보기 숨김 · QR(ecc M·저장) · 임베드(클립보드 일치) · 숏폼(`= buildShortformScript().fullText`·4구간·캡션 %·클립보드) · 악성 title `<img onerror>`·긴 질문 경계(이스케이프·`window.__xss` undefined).
- **I1~I5**: ko/en/ja 자동 감지 · 선택 전환·새로고침 유지·자동 복귀 · ko 100% 회귀 0 · 키 누락 폴백.
- **R1~R3**: r74.6 핵심 요소 · 320px 5모달+passCard 넘침 0 & reduced-motion `animation:none`/`transition:0s` · 전 시나리오 콘솔 error/pageerror 0건.
- **라이브 L1~L3b**: 법령 v1.2 · BALANCE 100/CORS · 모듈 2종 · 랜딩 4종 200+noindex · 루트/자산 21종 바이트 일치 · 실브라우저 390 부팅(밸런스 방 진입·언어 칩·계정 삭제 영역·콘솔 0).
- **미니앱**: 80파일 상한 대응 — sseuk-app 을 잠시 비런타임 제외·스킨 58종으로 추려 update(72파일 번들: `i18n-pack.js`·`viral-kit.js` 포함) → pull 해시 일치 확인 → sseuk-app 원상 복구(85항목·스킨 149·해시 OK). 미번들: JSON/HTML/manifest 5종(`BALANCE_GAME_100.json` 은 미니앱에서 절대 URL 도 차단되어 밸런스 카드만 조용히 숨김 — 앱 정상). 스킨 11종(`m2_av_13`, `m2_cs_01~10`)은 이번 미니앱 번들에서 제외(스토어/웹은 전체 포함).

## 6. 운영자 대기 (DB/SQL — 코드가 직접 쓰지 않음)

r75 는 `RPC 3종`을 **호출만** 한다. 실제 동작을 위해서는 Supabase SQL Editor 에서 아래 순서로 실행이 필요하다(둘 다 idempotent):

1. `sseuk-server/supabase/moderation_edit_v1.sql` — 신고 3회 자동 숨김 트리거(`hidden_reason='auto:reports'`) + `api_edit_my_question` · `api_delete_my_question`(0표 판정 `HAS_VOTES`)
2. `sseuk-server/supabase/account_delete_v1.sql` — `api_delete_my_account`(단일 트랜잭션, 익명화·원장 개인 연결 해제)

SQL 미적용 상태에서도 앱은 정상이며, 계정 삭제 버튼은 `PGRST202` → `unavailable` 문구(“지금은 계정 삭제를 처리할 수 없어요 · 문의 2sellia@naver.com”)로 안내한다. 실계정 1건 삭제 실측은 운영자 SQL 적용 뒤 진행.

## 7. 남은 것 / 다음 패치 제안

- 실기기(안드로이드 Pickle 앱)에서 i18n 전환·1폰 돌리기 손맛·바이럴 QR 저장 확인(운영자 SQL 적용 후 계정 삭제 실측 포함).
- 외부 사이트 iframe 임베드(임베드 코드는 지금 “복사해 둘 수 있게”만 — 실제 `embed=1` 페이지는 다음 업데이트).
- 미니앱 스킨 예산(80파일)은 스킨이 늘 때마다 압박 — 스킨 선별 기준을 자동화하면 좋다.
