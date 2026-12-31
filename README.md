# 슥틱 · SSEUKTIK

생각과 고민을 한 줄로 올리고, 좌(NO) / 우(YES) 스와이프로 투표하는 킬링타임 앱 **슥틱(SSEUKTIK)** 의 정적 웹 배포 저장소입니다.

- **라이브:** https://2sellia.github.io/sseuktik/
- **구성**
  - `index.html` — 앱 본체(단일 페이지, r74 — 💘 커플·친구 궁합 리포트 `?match=` · 결과 카드 PNG)
  - `admin.html` — 운영자 콘솔(noindex · 실서버 `admins` 권한 + RLS 보호)
  - `og-cover.png` — 링크 공유 미리보기 커버(1200×630)
  - `skins/` — 카드 스킨·캐릭터·테두리·도장 에셋 143개(webp/mp4)
  - `bgm/` — 배경 음악 9곡(mp3, 이 프로젝트를 위해 새로 만든 AI 생성 인스트루멘탈)
  - `privacy.html`, `terms.html` — 개인정보처리방침·이용약관
  - `t-9k3f7m2x-coin.html` — 테스트용 코인 충전 페이지(noindex)
- **서버:** Supabase(익명 로그인) — 실패 시 로컬 저장 모드(이 기기에만 임시 저장)로 자동 폴백
- **광고:** 없음(No-Ad)
- **AI 제작 고지:** 일부 기본 질문·꾸미기 아트워크·배경음악은 생성형 AI를 활용해 제작했어요.

## 배포
- GitHub Pages: `gh-pages` 브랜치 루트(`/`)에서 게시 → https://2sellia.github.io/sseuktik/
- `main`과 `gh-pages`는 같은 내용으로 유지합니다. 수정 시 두 브랜치 모두 푸시: `git push origin main main:gh-pages`
- `.nojekyll` 포함(정적 파일 그대로 서빙)
