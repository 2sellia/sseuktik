# 슥틱 r74.3 패치 노트 (2027-01-01)

기준본: r74.2 (`index.html` 559,820B · SHA-256 `22490294…` · 커밋 `7c41c33`) · `app.css` 309,294B
배포: `2sellia/sseuktik` `main` = `gh-pages` (r74.3 통합) · 미니앱 `fe216378-87d7-46ed-bde6-5ad6aae47b96` 갱신
결과물: `index.html` **565,854B**(+5,985) · `app.css` **311,970B**(+2,676) · Critical CSS **54,655B**(+1,543, 재추출) · DB/SQL 쓰기 0 · 새 저장 키 0 · 온리 스와이프 유지

## 반영 10종 (손맛·실기기 마감)

1. **스와이프 드래그 배경 컬러 물듦** — 오른쪽(YES) 드래그 = 시안 `#22d3ee`, 왼쪽(NO) = 로즈 `#f43f5e` 전면 워시(`.glow-yes/.glow-no`). 불투명도 = `min(1, |dx| / 150)` 로 드래그 거리에 비례(30→0.20 · 60→0.40 · 100→0.67 · 140→0.93 실측). `.glow` 의 `transition:opacity .1s` 제거 → 취소(스프링 복귀) 시 같은 틱에 즉시 0 원복. 결과 카드(`#resultPop`) 스와이프도 같은 함수 `swipeBleedOp` 공유.
2. **다음 카드 96% → 100% 스르르 줌업** — `.card.behind` 기준 `scale(0.96) translateY(12px)` · 드래그 중 `scale(0.96 + p*0.04)`(p = min(1,|dx|/60)) → 30px 0.98 · 60px 이상 1.00 · 복귀 시 0.96.
3. **방 입장 0.15초 카드 겹침 진입 모션** — `enterRoom` → `deckEnterPending` 1회 플래그 → `renderDeck` 에서 뒷카드 2장에 `deck-enter` 클래스. `@keyframes deckEnter1/deckEnter2` 0.15s `cubic-bezier(.22,1,.36,1)` (아래·작게 → 제자리로 촥 포개짐), `animationend` 에서 클래스 해제(드래그 인라인 transform 간섭 0). `prefers-reduced-motion` 이면 클래스 자체를 넣지 않음.
4. **도장 쾅! 카드 -2px 스프링 바운스** — 투표 순간 최상단 카드에 `stamp-bounce`, `@keyframes cardStampBounce` 0.3s(0 → -2px → +0.9 → -0.35 → 0)를 독립 `translate` 속성으로 애니메이션 → 비행 `transform` 과 병행. `prefers-reduced-motion` 제외.
5. **당겨서 새로고침 실수 차단** — `html,body{overscroll-behavior:none;overscroll-behavior-y:none}` · `.stage,#stage{overscroll-behavior:contain;overscroll-behavior-y:contain}`.
6. **스와이프 중 글씨 파랗게 긁힘 차단** — `#appRoot,#stage,.card,.card *,.controls,.controls *,.nav,.nb,.hdr,.room-bar,.room-progwrap,.toast,button` 에 `-webkit-user-select:none;user-select:none` · `input,textarea,select,[contenteditable]` 는 `text` 허용.
7. **iOS 사파리 입력창 자동 줌인 차단** — `.inp,.ta` · `.hsearch-inp` · `.fl-input` · `.bk-ta` 를 `font-size:max(16px, …)` 로, 전역 `input,textarea,select{font-size:max(16px,1em)}` → 실측 16개 입력 요소 전부 16px 이상.
8. **긴 질문 자동 글자 크기 조절** — 1차(렌더 시 카드 HTML 에 직접): 45자+ → `q-fit1` · 65자+ → `q-fit2`(피드 `.fq` 는 이 기준만 — 240장 추가 레이아웃 비용 0). 2차(덱 실측, 최대 3장): 3줄+ → 최소 1단계 · 5줄+ → 최소 2단계 · `.card-body` 잘림이면 `q-fit3`(+`q-tight` 본문 압축) → `q-fit4`(13px, 초소형 화면 최후 폴백). 390px 80자 질문 = 18.33px(2단계)·넘침 0, 320px 80자 = 13px·`q-tight`·넘침 0.
9. **토스트 상단 얇은 필 1.5초** — `.toast{top:calc(env(safe-area-inset-top) + 6px); bottom:auto; padding:5px 14px; border-radius:999px; font-size:11.5px}` · 표시 1700→**1500ms** · `placeToastAboveSnackbar` 는 인라인 `bottom` 을 지우기만 함(하단 버튼·스낵바·카드 본문 겹침 0). 실측: top 6px · 중심 195px(390 중앙) · 높이 27px · 1.08초 표시 · 1.73초 소멸.
10. **하단 탭 1px 샴페인 골드 언더라인 슬라이드** — `<nav class="nav">` 안에 `<span class="nav-ind" id="navInd">`, `height:1px; width:calc((100% - 12px) / 5); left:6px; background:#e5c88e; transition:transform .22s ease`. 탭 5개가 `flex:1` 균등 폭이라 레이아웃 읽기 없이 `translateX(calc(idx * 100%))` 로만 이동(강제 레이아웃 0 — 탭 전환 48→54ms 유지). 첫 화면·`showTab` 마지막에서 갱신.

## Critical CSS 재추출

`app.css` 에서 첫 화면(헤더·로비·하단 내비·배경) 적용 규칙만 순서 그대로 재발췌 — 53,112 → **54,655B**. `nav-ind`·`#e5c88e`·`overscroll-behavior:none`·`user-select:none`·신규 keyframes 3종 포함, 모든 규칙이 `app.css` 의 부분집합.
검증: 전체 vs Critical 단독 computed style 390/320 **0 diff** · DPR4 픽셀 diff 0 · DPR1 은 헤더 벨 배지 안티에일리어싱 미세차(20~65px, max 3~29/255)만.

## 검증

- r74.3 신규 `tests/test_r743.py` **19/19** (정적 5 + 브라우저 14 — 10종 전부 실측: 물듦 거리 비례·취소 즉시 원복 · zoom 0.96→1.00 · 진입 0.15s+reduced-motion · -2px 바운스 · overscroll · user-select · 입력 16px · 80자 넘침 0(390/320·덱/피드) · 토스트 위치/1.5초 · 언더라인 슬라이드 rAF 샘플)
- 회귀: r73 경제 **38/38** · r74 궁합 **44/44** · r74.2 **24/25** · r74.1 diet **16/17** · r73.1 **22/23**
  - 남은 3건은 전부 옛 스냅샷 비교: r74.2 R9(r74.1↔r74.2 로비 픽셀 diff 0) · r74.1 S2(app.css == r74.1 원문 토큰 동일) · r73.1 S7(삭제 라인 = 이동한 데이터 줄뿐) — r74.3 의 의도된 시각·기능 변경(골드 언더라인 · 토스트 위치 · 새 규칙 29개) 때문이며 기능 검사는 전부 PASS.
- 탭 전환 렌더 시간 r74.2 대비 동일(피드 44~66ms · 로비 2~4ms · 상점 40~73ms · 나 2~4ms).

## 남은 확인

- 실기기 1회 확인 권장: iOS Safari 노치 기기에서 상단 필 토스트 위치(env(safe-area-inset-top) 아래 6px) · 당겨서 새로고침 차단 · 입력창 포커스 시 자동 줌인 0.
- 미니앱은 80파일 상한 때문에 스킨 4개(`m2_cs_10`, `m2_fr_01~03`)가 번들에서 빠져 절대 URL 폴백(기존 성질 동일).
