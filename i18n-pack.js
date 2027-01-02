/*!
 * 슥틱(SSEUKTIK) — 글로벌 한·영·일 i18n 사전 팩 (i18n-pack.js) v1.5.0
 * ================================================================
 * index.html 보다 먼저 동기 로드하는 클래식 스크립트(외부 요청 0 · 외부 의존 0).
 * 브라우저에서는 window.SSEUK_I18N, Node 에서는 module.exports 로 노출된다.
 * 결과는 deepFreeze 된 읽기 전용 — 로드 중 어떤 전역 상태도 바꾸지 않는다.
 *
 * 지원 언어: ko(기본) · en · ja
 * 담긴 것: 실제 앱 UI 핵심 문자열 전 구간(탭·방·주제·덱/결과·로비·질문 올리기·
 *          토스트·온보딩·키보드 도움말·상점/보관함/도감·설정/BGM/약관 3줄 요약·
 *          백업·오프라인/에러·궁합 멘트·방 완주 카드·모달·피드).
 *
 * 사용 예 (브라우저):
 *   var I18N = window.SSEUK_I18N;
 *   I18N.t("nav.lobby");                          // "방 선택" (기본 ko)
 *   I18N.t("nav.lobby", "en");                    // "Rooms"
 *   I18N.t("nav.lobby", "ja");                    // "部屋"
 *   I18N.t("clear.sub", "en", { n: 7 });          // "You swiped all 7 cards"
 *   I18N.t("nav.lobby", "fr");                    // 지원 안 하는 언어 → ko 폴백
 *   I18N.t("no.such.key");                        // 없는 키 → 키 문자열 그대로(크래시 0)
 *   I18N.normalizeLang("en-US");                  // "en"
 *
 * 규칙: UI 이모지 0 · HTML 태그 0 · 외부 링크/요청 0 · 로컬 저장소 접근 0.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.SSEUK_I18N = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var VERSION = "1.5.0";
  var DEFAULT_LANG = "ko";
  var LANGS = ["ko", "en", "ja"];
  var LANG_NAMES = { ko: "한국어", en: "English", ja: "日本語" };

  /* ──────────────────────────────────────────────────────────
   * 0. 공통 헬퍼 (딥 프리즈 · 언어 정규화 · 템플릿 치환)
   * ────────────────────────────────────────────────────────── */
  function deepFreeze(obj) {
    if (!obj || (typeof obj !== "object" && typeof obj !== "function")) return obj;
    try { Object.freeze(obj); } catch (_) { return obj; }
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v && (typeof v === "object" || typeof v === "function") && !Object.isFrozen(v)) deepFreeze(v);
    });
    return obj;
  }

  /** "en-US" · "EN" · "ja_JP" → "en" / "ja" · 지원 밖/비문자열 → "ko" */
  function normalizeLang(lang) {
    if (typeof lang !== "string") return DEFAULT_LANG;
    var code = lang.trim().toLowerCase().split(/[-_]/)[0];
    return LANGS.indexOf(code) >= 0 ? code : DEFAULT_LANG;
  }

  /** "{name}" 토큰을 vars 값으로 치환. 값이 없는 토큰은 그대로 남긴다(빈칸으로 지우지 않음). */
  function fillTemplate(str, vars) {
    if (typeof str !== "string") return "";
    if (!vars || typeof vars !== "object") return str;
    return str.replace(/\{([A-Za-z0-9_]+)\}/g, function (match, name) {
      if (Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null) {
        return String(vars[name]);
      }
      return match;
    });
  }

  /* ──────────────────────────────────────────────────────────
   * 1. 사전 본문 — key: { ko, en, ja } (3개 언어 100% 대칭)
   *    ko 원문은 index.html 의 실제 UI 문구를 그대로 옮겼다.
   * ────────────────────────────────────────────────────────── */
  var MESSAGES = {

    /* ── 1) 하단 탭 5개 ───────────────────────────────────── */
    "nav.lobby": { ko: "방 선택", en: "Rooms", ja: "部屋" },
    "nav.feed": { ko: "피드", en: "Feed", ja: "フィード" },
    "nav.post": { ko: "올리기", en: "Post", ja: "投稿" },
    "nav.shop": { ko: "꾸미기", en: "Shop", ja: "着せ替え" },
    "nav.me": { ko: "칭호·나", en: "Titles & Me", ja: "マイページ" },

    /* ── 2) 방 카드 (전체 핫방 + 나이대 4방 = 5, 각 이름·설명) ── */
    "room.all.name": { ko: "전체 핫방", en: "Hot Now", ja: "アツい部屋" },
    "room.all.desc": { ko: "지금 제일 뜨거운 질문 모음", en: "The hottest questions right now", ja: "いま一番アツい質問まとめ" },
    "room.age10.name": { ko: "10대 방", en: "Teens", ja: "10代の部屋" },
    "room.age10.desc": { ko: "학교 · 썸 · 야식", en: "School · crushes · late-night snacks", ja: "学校・恋バナ・夜食" },
    "room.age20.name": { ko: "20대 방", en: "20s", ja: "20代の部屋" },
    "room.age20.desc": { ko: "연애 · 소비 · 자취", en: "Dating · spending · living solo", ja: "恋愛・消費・一人暮らし" },
    "room.age30.name": { ko: "30대 방", en: "30s", ja: "30代の部屋" },
    "room.age30.desc": { ko: "직장 · 결혼 · 현실", en: "Work · marriage · real life", ja: "仕事・結婚・現実" },
    "room.age40.name": { ko: "40대+ 방", en: "40s+", ja: "40代以上" },
    "room.age40.desc": { ko: "관계 · 가족 · 투자", en: "Relationships · family · investing", ja: "人間関係・家族・投資" },

    /* ── 3) 주제 5개 (이름 + 설명 · 주제 방 이름으로도 사용) ── */
    "topic.spend.name": { ko: "소비", en: "Spending", ja: "消費" },
    "topic.spend.desc": { ko: "가성비 · 지름신 · 지갑", en: "Deals · impulse buys · wallet pain", ja: "コスパ・衝動買い・お財布" },
    "topic.love.name": { ko: "카톡/연애", en: "Texts & Dating", ja: "LINE・恋愛" },
    "topic.love.desc": { ko: "썸 · 고백 · 밀당", en: "Crushes · confessions · mind games", ja: "曖昧・告白・駆け引き" },
    "topic.work.name": { ko: "직장", en: "Work", ja: "仕事" },
    "topic.work.desc": { ko: "퇴사 · 상사 · 워라밸", en: "Quitting · bosses · work-life balance", ja: "退職・上司・ワークライフバランス" },
    "topic.people.name": { ko: "인간관계", en: "Relationships", ja: "人間関係" },
    "topic.people.desc": { ko: "친구 · 축의금 · 모임", en: "Friends · wedding gifts · hangs", ja: "友達・ご祝儀・集まり" },
    "topic.daily.name": { ko: "일상", en: "Daily Life", ja: "日常" },
    "topic.daily.desc": { ko: "야식 · 루틴 · 취미", en: "Late-night eats · routines · hobbies", ja: "夜食・ルーティン・趣味" },

    /* ── 4) 덱 · 스와이프 · 결과 배지 ─────────────────────── */
    "deck.yes": { ko: "YES", en: "Yes", ja: "アリ" },
    "deck.no": { ko: "NO", en: "Nope", ja: "ナシ" },
    "deck.pass": { ko: "패스", en: "Pass", ja: "パス" },
    "deck.undo": { ko: "되돌리기", en: "Undo", ja: "元に戻す" },
    "deck.comment": { ko: "댓글", en: "Comments", ja: "コメント" },
    "deck.next": { ko: "다음 질문 →", en: "Next question →", ja: "次の質問へ →" },
    "deck.myChoiceYes": { ko: "내 선택: YES", en: "My pick: Yes", ja: "私の答え：アリ" },
    "deck.myChoiceNo": { ko: "내 선택: NO", en: "My pick: Nope", ja: "私の答え：ナシ" },
    "deck.majorityHit": { ko: "다수파 적중", en: "Nailed the majority", ja: "多数派と同じ！" },
    "deck.coinPlus1": { ko: "+1 슥틱코인", en: "+1 SSEUKTIK Coin", ja: "+1 SSEUKTIKコイン" },
    "deck.comboBonus": { ko: "+1 콤보 보너스", en: "+1 combo bonus", ja: "+1コンボボーナス" },
    "deck.swipeHint": { ko: "← → 스와이프로 다음 질문", en: "Swipe ← → for the next one", ja: "← → スワイプで次の質問" },
    "deck.liveNote": { ko: "서버 실시간 집계예요 · 24시간 마감 후 최종 결과가 공개돼요", en: "Live votes from the server · final results drop 24h after posting", ja: "サーバーでリアルタイム集計中・投稿から24時間で結果発表" },
    "deck.noVotes": { ko: "NO {n}표", en: "Nope {n} votes", ja: "ナシ {n}票" },
    "deck.yesVotes": { ko: "YES {n}표", en: "Yes {n} votes", ja: "アリ {n}票" },
    "deck.resultStamp": { ko: "결과 도장", en: "Result stamp", ja: "結果スタンプ" },
    "deck.askFriend": { ko: "친구에게 물어보기", en: "Ask a friend", ja: "友達に聞いてみる" },

    /* ── 5) 로비 (진행률 · 보상 · 초대 배너) ──────────────── */
    "lobby.recentViewed": { ko: "최근 본 카드", en: "Recently viewed", ja: "最近見たカード" },
    "lobby.recentViewedSub": { ko: "최대 5장 · 탭 → 결과 도장", en: "Up to 5 · tap for the result stamp", ja: "最大5枚・タップで結果スタンプ" },
    "lobby.daily5": { ko: "오늘의 5문제 완주 +5 코인", en: "Finish today's 5 questions · +5 coins", ja: "今日の5問クリアで +5コイン" },
    "lobby.allClear": { ko: "4방 올클리어 +5 코인 · [올라운더] 칭호 해금", en: "All 4 rooms cleared +5 coins · [All-rounder] title unlocked", ja: "4部屋すべてクリアで +5コイン・[オールラウンダー]称号解放" },
    "lobby.catClear": { ko: "전 주제 마스터 +5 코인 · [토픽 마스터] 칭호 해금", en: "All topics mastered +5 coins · [Topic Master] title unlocked", ja: "全トピック制覇 +5コイン・[トピックマスター]称号解放" },
    "lobby.mini3": { ko: "오늘 3장만! +5 코인", en: "Just 3 cards today! +5 coins", ja: "今日は3枚だけ！+5コイン" },
    "lobby.dailyMissionAll": { ko: "오늘 미션 올클리어!", en: "All of today's missions cleared!", ja: "今日のミッション全部クリア！" },
    "lobby.topicClearTracker": { ko: "주제 완주 {done}/{total}", en: "Topics cleared {done}/{total}", ja: "トピッククリア {done}/{total}" },
    "lobby.cleared": { ko: "완주", en: "Cleared", ja: "クリア" },
    "lobby.leftCount": { ko: "{n}장 남음", en: "{n} left", ja: "残り{n}枚" },
    "lobby.dailyStreak": { ko: "연속 {n}일", en: "{n}-day streak", ja: "{n}日連続" },
    "lobby.roomProgress": { ko: "{n}장", en: "{n} cards", ja: "{n}枚" },

    /* ── 6) 질문 올리기 시트 ──────────────────────────────── */
    "post.title": { ko: "3초 질문 올리기", en: "Drop a question in 3 seconds", ja: "3秒で質問を投稿" },
    "post.qLabel": { ko: "한 줄 질문 · 생각 (최대 90자)", en: "One-line question or thought (up to 90 characters)", ja: "ひとこと質問・考え（最大90文字）" },
    "post.qPlaceholder": { ko: "예) 소개팅 첫 만남에 30만 원짜리 신발 신어도 됨?", en: "e.g. Is it OK to wear $300 sneakers on a first date?", ja: "例）初デートに3万円のスニーカー履いてもOK？" },
    "post.subLabel": { ko: "부연 설명 (선택)", en: "Extra context (optional)", ja: "補足説明（任意）" },
    "post.subPlaceholder": { ko: "상황 한 줄 더 적으면 투표율이 올라가요", en: "Add one more line and you'll get more votes", ja: "状況をもう一行足すと投票が増えます" },
    "post.noLabel": { ko: "NO 라벨", en: "Nope label", ja: "ナシラベル" },
    "post.yesLabel": { ko: "YES 라벨", en: "Yes label", ja: "アリラベル" },
    "post.catLabel": { ko: "카테고리", en: "Category", ja: "カテゴリ" },
    "post.roomLabel": { ko: "올릴 방 (나이대)", en: "Room to post in (age group)", ja: "投稿する部屋（年代）" },
    "post.allAges": { ko: "전 연령", en: "All ages", ja: "全年齢" },
    "post.photoLabel": { ko: "사진 1장 첨부 (선택 · JPG/PNG/WebP/GIF 2MB 이하)", en: "Attach one photo (optional · JPG/PNG/WebP/GIF up to 2MB)", ja: "写真1枚を添付（任意・JPG/PNG/WebP/GIF 2MB以下）" },
    "post.photoCap": { ko: "사진 캡션 (선택 · 최대 40자)", en: "Photo caption (optional · up to 40 characters)", ja: "写真キャプション（任意・最大40文字）" },
    "post.previewLabel": { ko: "올리기 미리보기", en: "Post preview", ja: "投稿プレビュー" },
    "post.submit": { ko: "내 칭호·스킨으로 올리기", en: "Post with my title and skin", ja: "自分の称号・スキンで投稿する" },

    /* ── 7) 버튼 · 토스트 ─────────────────────────────────── */
    "toast.voteUndone": { ko: "투표를 되돌렸어요", en: "Vote undone", ja: "投票を戻したよ" },
    "toast.undoQuickVote": { ko: "되돌렸어요", en: "Undone", ja: "戻したよ" },
    "toast.nothingToUndo": { ko: "되돌릴 카드가 없어요", en: "No card to undo", ja: "戻せるカードがないよ" },
    "toast.passedBack": { ko: "패스 · 카드를 맨 뒤로 보냈어요", en: "Passed · card moved to the back", ja: "パス・カードを一番うしろに送ったよ" },
    "toast.noPassed": { ko: "패스한 카드가 없어요", en: "No passed cards", ja: "パスしたカードはないよ" },
    "toast.lastCardBack": { ko: "마지막 카드라 맨 뒤로 보낼 수 없어요", en: "This is the last card · it can't go to the back", ja: "最後のカードだから後ろに送れないよ" },
    "toast.cardRefilled": { ko: "카드 새로 채웠어요", en: "Cards refilled", ja: "カードを入れ替えたよ" },
    "toast.roomRefilled": { ko: "{room} 카드 다시 채웠어요", en: "Cards refilled for {room}", ja: "{room}のカードを入れ替えたよ" },
    "toast.movedToRoom": { ko: "{room} 방으로 이동했어요", en: "Moved to {room}", ja: "{room}の部屋に移動したよ" },
    "toast.commentPosted": { ko: "댓글을 등록했어요", en: "Comment posted", ja: "コメントしたよ" },
    "toast.commentTooFast": { ko: "댓글을 너무 빨리 달았어요 · 조금 뒤에요", en: "You're commenting too fast · try again in a sec", ja: "コメントの間隔が短すぎるよ・少し待ってね" },
    "toast.posted": { ko: "질문을 올렸어요", en: "Question posted", ja: "質問を投稿したよ" },
    "toast.postDone": { ko: "질문 올리기 완료!", en: "Question posted!", ja: "質問の投稿が完了！" },
    "toast.writeQuestion": { ko: "질문을 적어 주세요", en: "Please write a question", ja: "質問を入力してください" },
    "toast.questionDeleted": { ko: "질문을 삭제했어요", en: "Question deleted", ja: "質問を削除したよ" },
    "toast.coinShort": { ko: "코인이 부족해요", en: "Not enough coins", ja: "コインが足りないよ" },
    "toast.coinShortDetail": { ko: "코인이 부족해요 · 필요 {need}", en: "Not enough coins · need {need}", ja: "コインが足りないよ・必要 {need}" },
    "toast.coinShortNeedHave": { ko: "코인이 부족해요 · 필요 {need} / 보유 {have}", en: "Not enough coins · need {need} / you have {have}", ja: "コイン不足・必要 {need} / 所持 {have}" },
    "toast.alreadyOwned": { ko: "이미 보유한 아이템이에요", en: "You already own this item", ja: "もう持ってるアイテムだよ" },
    "toast.equipped": { ko: "{name} 적용 완료 · 투표 카드에도 바로 반영됐어요", en: "{name} equipped · now showing on your voting cards too", ja: "{name}を装備したよ・投票カードにもすぐ反映されるよ" },
    "toast.equippedTitle": { ko: "[{title}] 장착", en: "[{title}] equipped", ja: "[{title}]を装着" },
    "toast.priceChanged": { ko: "가격 정보가 바뀌었어요 · 잠시 후 다시 시도해 주세요", en: "The price changed · please try again shortly", ja: "価格が変わりました・しばらくしてからもう一度お試しください" },
    "toast.requestLimit": { ko: "요청이 너무 많아요 · 잠시 후 다시 시도해 주세요", en: "Too many requests · please try again shortly", ja: "リクエストが多すぎます・しばらくしてからもう一度お試しください" },
    "toast.linkCopied": { ko: "링크를 복사했어요 · 친구에게 보내 보세요", en: "Link copied · send it to a friend", ja: "リンクをコピーしたよ・友達に送ってみて" },
    "toast.backupCopied": { ko: "백업 코드를 복사했어요 · 메모장에 저장해 두세요", en: "Backup code copied · save it in your notes", ja: "バックアップコードをコピーしたよ・メモに保存しておいてね" },
    "toast.restored": { ko: "내 기록을 복원했어요!", en: "Your history has been restored!", ja: "記録を復元したよ！" },
    "toast.muted": { ko: "무음 상태예요 · 볼륨을 올려 보세요", en: "You're on mute · try turning the volume up", ja: "消音中だよ・音量を上げてみてね" },
    "toast.serverBusy": { ko: "서버가 잠시 바빠요 · 나중에 다시 시도해 주세요", en: "The server is busy · please try again later", ja: "サーバーが混み合っています・後でもう一度お試しください" },
    "toast.sessionExpired": { ko: "서버 세션이 만료됐어요 · 다시 연결할게요", en: "Server session expired · reconnecting", ja: "サーバーセッションの期限が切れたよ・再接続するね" },
    "toast.banned": { ko: "욕설·비방·개인정보·선거 금지어가 있어요", en: "Your post has blocked words: abuse, personal info, or election content", ja: "禁止ワード（暴言・誹謗・個人情報・選挙）が含まれているよ" },
    "toast.reportReasonFirst": { ko: "신고 사유를 먼저 골라 주세요", en: "Please choose a report reason first", ja: "通報理由を先に選んでね" },
    "toast.alreadyHidden": { ko: "이미 숨김 처리된 글이에요", en: "This post is already hidden", ja: "もう非表示にした投稿だよ" },
    "toast.hiddenLocal": { ko: "숨김 처리했어요 · 이 기기에서만", en: "Hidden · on this device only", ja: "非表示にしたよ・この端末だけ" },
    "toast.blocked": { ko: "차단했어요", en: "Blocked", ja: "ブロックしたよ" },
    "toast.blockUndone": { ko: "차단을 풀었어요", en: "Block removed", ja: "ブロックを解除したよ" },
    "toast.historyNone": { ko: "저장된 기록이 없어요 · 먼저 한 장 넘겨 보세요", en: "No saved history · swipe one card first", ja: "保存された記録がないよ・まず1枚スワイプしてみて" },
    "toast.boostApplied": { ko: "부스트 적용 · 이 기기에서 먼저 보여요", en: "Boost applied · shown first on this device", ja: "ブースト適用・この端末で先に表示されるよ" },
    "toast.boostAlready": { ko: "이미 부스트 중이에요", en: "Already boosted", ja: "すでにブースト中だよ" },
    "toast.daily5Done": { ko: "오늘의 5문제 완주 · 보너스 +5 코인", en: "Today's 5 questions complete · bonus +5 coins", ja: "今日の5問クリア・ボーナス +5コイン" },
    "toast.dailyMission": { ko: "오늘 미션 올클리어! · 보너스 +3 코인", en: "Today's mission complete! · bonus +3 coins", ja: "今日のミッション全部クリア！・ボーナス +3コイン" },
    "toast.comboBonus": { ko: "{label} 보너스 +{amount} 코인!", en: "{label} bonus +{amount} coins!", ja: "{label}ボーナス +{amount}コイン！" },

    /* ── 8) 온보딩 (운영정책 동의 게이트 · 첫 글/댓글 전 1회) ── */
    "onboarding.title": { ko: "운영정책 동의", en: "Community policy consent", ja: "運営ポリシーへの同意" },
    "onboarding.lead": { ko: "첫 투표·글·댓글 전에 한 번만 확인해요. 만 14세 이상만 이용할 수 있어요.", en: "One quick check before your first vote, post, or comment. Only ages 14 and up can use the app.", ja: "初めての投票・投稿・コメントの前に一度だけ確認します。14歳以上の方のみご利用いただけます。" },
    "onboarding.rule1": { ko: "욕설·비방, 성적·불쾌한 내용, 개인정보, 광고·도배, 선거·정치 글은 금지돼요.", en: "Swearing, harassment, sexual or offensive content, personal info, ads or spam, and election or political posts are not allowed.", ja: "暴言・誹謗、性的・不快な内容、個人情報、広告・スパム、選挙・政治の投稿は禁止です。" },
    "onboarding.rule2": { ko: "신고하면 목록에서 바로 숨겨지고, 서버에 올라온 글은 서버로도 접수돼요. 작성자 차단도 할 수 있어요.", en: "Reported posts are hidden right away, and posts on the server are also reported there. You can block the author too.", ja: "通報すると一覧からすぐ非表示になり、サーバー上の投稿はサーバーにも通報されます。投稿者のブロックもできます。" },
    "onboarding.rule3": { ko: "슥틱코인은 무료 적립·앱 안 전용이라 현금 환전·양도·상품권 구매는 안 돼요.", en: "SSEUKTIK Coins are free rewards for in-app use only, and can't be cashed out, transferred, or used for gift cards.", ja: "SSEUKTIKコインは無料で貯まるアプリ内専用のもので、現金化・譲渡・商品券の購入はできません。" },
    "onboarding.rule4": { ko: "이 앱은 만 14세 미만은 이용할 수 없어요.", en: "This app is not available to anyone under 14.", ja: "このアプリは14歳未満の方はご利用いただけません。" },
    "onboarding.fine": { ko: "버튼을 누르면 만 14세 이상이며 운영정책·이용약관·개인정보처리방침에 동의하는 것으로 봐요.", en: "By tapping the button, you confirm you are 14 or older and agree to the Community Policy, Terms of Service, and Privacy Policy.", ja: "ボタンを押すと、14歳以上であり、運営ポリシー・利用規約・プライバシーポリシーに同意したものとみなされます。" },
    "onboarding.agree": { ko: "동의하고 계속", en: "Agree and continue", ja: "同意して続ける" },
    "onboarding.decline": { ko: "동의하지 않음", en: "Don't agree", ja: "同意しない" },
    "onboarding.declineToast": { ko: "동의하지 않으면 투표·글·댓글을 쓸 수 없어요", en: "You can't vote, post, or comment without agreeing", ja: "同意しないと投票・投稿・コメントはできません" },

    /* ── 9) 키보드 단축키 도움말 ──────────────────────────── */
    "help.title": { ko: "키보드 단축키", en: "Keyboard shortcuts", ja: "キーボードショートカット" },
    "help.no": { ko: "NO로 넘기기", en: "Swipe left for NO", ja: "左スワイプでNO" },
    "help.yes": { ko: "YES로 넘기기", en: "Swipe right for YES", ja: "右スワイプでYES" },
    "help.next": { ko: "다음 질문", en: "Next question", ja: "次の質問" },
    "help.undo": { ko: "되돌리기", en: "Undo", ja: "元に戻す" },
    "help.pass": { ko: "패스 (맨 뒤로)", en: "Pass (send to back)", ja: "パス（一番後ろへ）" },
    "help.close": { ko: "닫기", en: "Close", ja: "閉じる" },
    "help.note": { ko: "PC·태블릿 키보드에서 바로 스와이프 · ? 로 열고 닫기", en: "Swipe with your keyboard on PC or tablet · press ? to open or close", ja: "PC・タブレットはキーボードでそのままスワイプ・? で開閉" },

    /* ── 10) 상점 · 보관함 · 도감(칭호/업적) ─────────────── */
    "shop.title": { ko: "꾸미기", en: "Shop", ja: "着せ替え" },
    "shop.catLabel": { ko: "꾸미기 카테고리", en: "Shop categories", ja: "着せ替えカテゴリ" },
    "shop.filterLabel": { ko: "꾸미기 상태 필터", en: "Filter by status", ja: "状態フィルター" },
    "shop.tab.skins": { ko: "카드스킨", en: "Card skins", ja: "カードスキン" },
    "shop.tab.chars": { ko: "캐릭터", en: "Characters", ja: "キャラクター" },
    "shop.tab.frames": { ko: "테두리", en: "Frames", ja: "フレーム" },
    "shop.tab.stamps": { ko: "도장", en: "Stamps", ja: "スタンプ" },
    "shop.filter.all": { ko: "전체", en: "All", ja: "すべて" },
    "shop.filter.owned": { ko: "보유", en: "Owned", ja: "所持" },
    "shop.filter.unowned": { ko: "미보유", en: "Not owned", ja: "未所持" },
    "shop.filter.new": { ko: "NEW", en: "NEW", ja: "NEW" },
    "shop.vault": { ko: "내 보관함 {n}", en: "My collection {n}", ja: "マイコレクション {n}" },
    "shop.vaultAria": { ko: "내 보관함 · 보유 {n}종만 보기", en: "My collection · show only the {n} items I own", ja: "マイコレクション・所持している{n}種類だけ表示" },
    "shop.buy": { ko: "{price} 코인 구매", en: "Buy for {price} coins", ja: "{price}コインで購入" },
    "shop.equip": { ko: "장착", en: "Equip", ja: "装着" },
    "shop.equipped": { ko: "장착 중", en: "Equipped", ja: "装着中" },
    "shop.achOnly": { ko: "업적 전용", en: "Achievement", ja: "実績限定" },
    "shop.notForSale": { ko: "비매품", en: "Not for sale", ja: "非売品" },
    "shop.mythic": { ko: "신화", en: "Mythic", ja: "神話" },
    "shop.signature": { ko: "시그니처", en: "Signature", ja: "シグネチャ" },
    "shop.emptyVault": { ko: "아직 보관함이 비어 있어요 · 상점에서 마음에 드는 아이템을 골라 보세요", en: "Your collection is empty · pick something you like in the shop", ja: "コレクションはまだ空です・ショップでお気に入りを選んでみましょう" },
    "shop.previewNote": { ko: "상점 미리보기 · 지금 장착한 캐릭터·스킨·테두리·도장으로 만든 예시 도장이에요", en: "Shop preview · a sample stamp made with your current character, skin, frame, and stamp", ja: "ショップのプレビュー・今装着しているキャラクター・スキン・フレーム・スタンプで作った見本スタンプです" },
    "collection.titles": { ko: "칭호 컬렉션", en: "Title collection", ja: "称号コレクション" },
    "collection.titlesProgress": { ko: "해금 {unlocked}/{total}", en: "Unlocked {unlocked}/{total}", ja: "解放 {unlocked}/{total}" },
    "collection.titlesLocked": { ko: "아직 잠김", en: "Locked", ja: "まだロック中" },
    "collection.ach": { ko: "업적", en: "Achievements", ja: "実績" },

    /* ── 11) 설정 · BGM · 약관 3줄 요약 · 백업 ─────────────── */
    "settings.title": { ko: "칭호·나", en: "Titles & Me", ja: "称号・マイページ" },
    "settings.bgm": { ko: "배경 음악 · BGM", en: "Background music · BGM", ja: "背景音楽・BGM" },
    "settings.bgmPick": { ko: "곡 고르기 · 볼륨 조절", en: "Pick a track · adjust volume", ja: "曲を選ぶ・音量調整" },
    "settings.sfx": { ko: "효과음", en: "Sound effects", ja: "効果音" },
    "settings.sfxNote": { ko: "BGM과 따로 켜고 꺼요", en: "Turns on and off separately from BGM", ja: "BGMとは別にオン・オフできます" },
    "settings.sfxVolume": { ko: "효과음 볼륨", en: "Sound effect volume", ja: "効果音の音量" },
    "settings.preview": { ko: "미리듣기", en: "Preview", ja: "試聴" },
    "settings.haptics": { ko: "진동 피드백", en: "Haptic feedback", ja: "振動フィードバック" },
    "settings.backup": { ko: "내 기록 백업 · 복원", en: "Back up and restore my history", ja: "記録のバックアップ・復元" },
    "settings.backupHelp": { ko: "폰을 바꾸거나 브라우저 초기화 전에 코드를 복사해 두면 그대로 복원돼요", en: "Copy your code before switching phones or resetting your browser, and your history comes back as it was", ja: "機種変更やブラウザのリセット前にコードをコピーしておくと、そのまま復元できます" },
    "settings.copyCode": { ko: "백업 코드 복사", en: "Copy backup code", ja: "バックアップをコピー" },
    "settings.restoreCode": { ko: "코드로 복원", en: "Restore from code", ja: "コードで復元" },
    "settings.policy": { ko: "약관 · 정책", en: "Terms and policies", ja: "規約・ポリシー" },
    "settings.theme": { ko: "화면 테마", en: "Screen theme", ja: "画面テーマ" },
    "settings.themeDark": { ko: "다크", en: "Dark", ja: "ダーク" },
    "settings.themeLight": { ko: "라이트", en: "Light", ja: "ライト" },
    "settings.themeNote": { ko: "밝은 화이트 화면 · 탭하면 바로 바뀌고 이 기기에 저장돼요", en: "Bright white screen · switches instantly and stays on this device", ja: "明るいホワイト画面・タップですぐ切り替わり、この端末に保存されます" },
    "bgm.volume": { ko: "BGM 볼륨", en: "BGM volume", ja: "BGM音量" },
    "bgm.sfxToggle": { ko: "효과음 켜기/끄기", en: "Turn sound effects on or off", ja: "効果音のオン・オフ" },
    "bgm.prev": { ko: "이전 곡", en: "Previous track", ja: "前の曲" },
    "bgm.next": { ko: "다음 곡", en: "Next track", ja: "次の曲" },
    "bgm.note": { ko: "음원은 슥틱 BGM 9곡을 스트리밍해요 · 곡이 끝나면 다음 곡이 자동으로 이어지고, 외부 음원을 불러오지 못하면 자동으로 꺼져요.", en: "Streams 9 SSEUKTIK BGM tracks · when a track ends the next one plays automatically, and it turns off by itself if the audio can't load.", ja: "SSEUKTIKのBGM 9曲をストリーミングします・曲が終わると次の曲が自動で続き、外部音源を読み込めない場合は自動でオフになります。" },
    "terms.tabsLabel": { ko: "약관·정책", en: "Terms and policies", ja: "規約・ポリシー" },
    "terms.tab.terms": { ko: "이용약관", en: "Terms of Service", ja: "利用規約" },
    "terms.tab.privacy": { ko: "개인정보처리방침", en: "Privacy Policy", ja: "プライバシーポリシー" },
    "terms.tab.policy": { ko: "운영정책", en: "Community Policy", ja: "運営ポリシー" },
    "terms.tab.manage": { ko: "내 기기 관리", en: "Manage this device", ja: "この端末の管理" },
    "terms.summaryLabel": { ko: "개인정보 처리 3줄 요약", en: "Privacy in three lines", ja: "プライバシーの3行まとめ" },
    "terms.noCollect": { ko: "수집 안 하는 것", en: "What we never collect", ja: "収集しないもの" },
    "terms.noCollectList": { ko: "이름 · 이메일 · 전화번호 · 위치 · 광고ID", en: "Name · email · phone number · location · ad ID", ja: "名前・メール・電話番号・位置情報・広告ID" },
    "terms.keep": { ko: "저장하는 것", en: "What we store", ja: "保存するもの" },
    "terms.keepList": { ko: "투표 · 질문 · 한 줄 생각 · 익명 세션 식별자", en: "Votes · questions · one-line thoughts · anonymous session ID", ja: "投票・質問・ひとこと・匿名セッション識別子" },
    "terms.delete": { ko: "즉시 삭제", en: "Delete right away", ja: "すぐに削除" },
    "terms.deleteList": { ko: "내 기기 관리에서 숨김 · 차단 · 기록 초기화", en: "Hide, block, or reset your history in Manage this device", ja: "この端末の管理から非表示・ブロック・履歴の初期化" },
    "terms.aiNote": { ko: "꾸미기 아트워크 일부와 배경음악은 생성형 AI로 제작했어요.", en: "Some decorative artwork and background music were created with generative AI.", ja: "着せ替えアートの一部とBGMは生成AIで制作しました。" },
    "backup.title": { ko: "내 기록 복원", en: "Restore my history", ja: "記録を復元" },
    "backup.help": { ko: "백업 코드를 붙여넣고 복원하기를 누르면 이 기기의 슥틱 기록이 그대로 되살아나요.", en: "Paste your backup code and tap Restore, and your SSEUKTIK history on this device comes right back.", ja: "バックアップコードを貼り付けて復元を押すと、この端末のSSEUKTIK記録がそのまま戻ります。" },
    "backup.restore": { ko: "복원하기", en: "Restore", ja: "復元する" },
    "backup.codeTitle": { ko: "백업 코드", en: "Backup code", ja: "バックアップコード" },
    "backup.copyBlocked": { ko: "클립보드 복사가 막혀 있어요 · 아래 코드를 길게 눌러 전체 선택 후 복사해 주세요.", en: "Clipboard access is blocked · press and hold the code below, select all, and copy.", ja: "クリップボードへのコピーがブロックされています・下のコードを長押しして全選択し、コピーしてください。" },

    /* ── 12) 오프라인 · 에러 안내 ──────────────────────────── */
    "offline.banner": { ko: "오프라인 · 연결되면 자동 반영할게요", en: "Offline · changes will sync when you reconnect", ja: "オフライン・接続すると自動で反映されます" },
    "error.network": { ko: "서버 확인이 안 돼요 · 연결을 확인하고 다시 시도해 주세요", en: "Can't reach the server · check your connection and try again", ja: "サーバーを確認できません・接続を確認してもう一度お試しください" },
    "error.sessionResync": { ko: "서버 세션을 다시 맞추는 중이에요 · 잠시 후 다시 시도해 주세요", en: "Resyncing your server session · please try again shortly", ja: "サーバーセッションを再同期中です・しばらくしてからもう一度お試しください" },
    "error.sessionRestricted": { ko: "이용이 제한된 세션이에요", en: "This session is restricted", ja: "利用制限されたセッションです" },
    "error.localMode": { ko: "로컬 저장 모드예요 · 샘플 질문의 참여 수와 %는 예시예요", en: "Local save mode · sample question counts and % are examples", ja: "ローカル保存モードです・サンプル質問の参加数と%は例です" },
    "error.serverNotReady": { ko: "서버 설정이 아직 안 끝났어요 · 로컬 저장 모드로 실행", en: "Server setup isn't finished yet · running in local save mode", ja: "サーバー設定がまだ完了していません・ローカル保存モードで実行します" },
    "error.imageReady": { ko: "결과 카드 PNG를 만들었어요 · 저장이 안 되면 이미지를 길게 눌러 저장하세요", en: "Result card PNG is ready · if saving fails, press and hold the image to save it", ja: "結果カードPNGを作成しました・保存できない場合は画像を長押しして保存してください" },
    "error.imageFail": { ko: "결과 카드를 만들지 못했어요", en: "Couldn't create the result card", ja: "結果カードを作成できませんでした" },
    "error.linkFail": { ko: "공유 링크를 만들지 못했어요", en: "Couldn't create a share link", ja: "共有リンクを作成できませんでした" },
    "error.purchaseCheck": { ko: "구매 정보를 확인하지 못했어요 · 잠시 후 다시 시도해 주세요", en: "Couldn't verify the purchase · please try again shortly", ja: "購入情報を確認できませんでした・しばらくしてからもう一度お試しください" },
    "error.closedCard": { ko: "마감된 질문이에요 · 투표할 수 없어요", en: "This question is closed · you can't vote on it", ja: "締め切られた質問です・投票できません" },
    "error.timeUp": { ko: "방금 24시간이 끝났어요 · 마감 결과는 피드에서", en: "The 24 hours just ended · see the final result in the feed", ja: "24時間が経過しました・締め切り結果はフィードで確認できます" },
    "error.noStampLive": { ko: "진행 중엔 도장을 만들 수 없어요 · 마감 후 공개", en: "Stamps unlock once the question closes", ja: "進行中はスタンプを作成できません・締め切り後に公開されます" },
    "error.audioFallback": { ko: "외부 음원을 불러오지 못했어요 · 웹 링크에서 들을 수 있어요", en: "Couldn't load the audio · you can listen via the web link", ja: "外部音源を読み込めませんでした・ウェブリンクで聴けます" },

    /* ── 13) 궁합 테스트 (?match= · 등급 멘트 5단계) ───────── */
    "match.title": { ko: "친구와 가치관 궁합 테스트", en: "Friend compatibility test", ja: "友達と価値観マッチ診断" },
    "match.lead": { ko: "내가 최근에 고른 선택 5개로 링크를 만들면, 친구가 같은 5개를 찍고 일치율 카드로 돌려줘요", en: "Pick 5 of your recent answers, make a link, and your friend answers the same 5 and sends you a match card", ja: "最近選んだ5つの選択でリンクを作ると、友達が同じ5つに答えて一致率カードを送り返してくれます" },
    "match.createLink": { ko: "궁합 테스트 링크 만들기", en: "Make a match test link", ja: "価値観マッチのリンクを作る" },
    "match.createHint": { ko: "내 선택 5개로 링크 만들기 · 일치율 카드 공유", en: "Make a link from 5 of your picks · share a match card", ja: "自分の選択5つでリンク作成・一致率カードを共有" },
    "match.createProgress": { ko: "궁합 테스트 링크 만들기 ({n}/5)", en: "Make a match test link ({n}/5)", ja: "価値観マッチのリンクを作る（{n}/5）" },
    "match.linkReady": { ko: "궁합 테스트 링크를 만들었어요!", en: "Your match test link is ready!", ja: "価値観マッチのリンクを作成しました！" },
    "match.linkBad": { ko: "궁합 링크가 올바르지 않아요 · 새 링크를 만들어 보내 주세요", en: "Invalid match link · make a new one", ja: "マッチリンクが正しくありません・新しいリンクを作って送ってください" },
    "match.linkFirst": { ko: "먼저 궁합 테스트 링크를 만들어 주세요", en: "Make a match test link first", ja: "まず価値観マッチのリンクを作ってください" },
    "match.resultKicker": { ko: "우리 궁합 결과", en: "Our match result", ja: "ふたりの相性結果" },
    "match.sameCount": { ko: "5개 질문 중 {same}개 일치", en: "{same} of 5 questions match", ja: "5問中 {same}問が一致" },
    "match.same": { ko: "일치", en: "Match", ja: "一致" },
    "match.diff": { ko: "불일치", en: "Different", ja: "不一致" },
    "match.meSide": { ko: "나", en: "Me", ja: "私" },
    "match.friendSide": { ko: "친구", en: "Friend", ja: "友達" },
    "match.savePng": { ko: "결과 카드 이미지 저장 (PNG)", en: "Save PNG card", ja: "結果カードを保存（PNG）" },
    "match.remake": { ko: "나도 새 궁합 링크 만들기", en: "Make my own match link too", ja: "自分も新しくマッチリンクを作る" },
    "match.note": { ko: "친구에게 결과 카드를 보내고, 너도 링크를 만들어 친구 궁합을 물어보세요", en: "Send the result card to your friend, and make your own link to ask about your match", ja: "友達に結果カードを送って、自分もリンクを作って相性を聞いてみましょう" },
    "match.pngNote": { ko: "1080×1350 세로형 결과 카드예요 · 저장이 안 되면 이미지를 길게 눌러 저장해 주세요", en: "A 1080×1350 vertical result card · if saving fails, press and hold the image to save it", ja: "1080×1350の縦長結果カードです・保存できない場合は画像を長押しして保存してください" },
    "match.grade.soul.title": { ko: "완벽한 소울메이트", en: "Perfect soulmates", ja: "完璧なソウルメイト" },
    "match.grade.soul.line": { ko: "5개 질문 전부 똑같이! 말 안 해도 통하는 사이예요", en: "All 5 answers match! You get each other without a word", ja: "5問すべて同じ！言葉にしなくても通じ合える仲" },
    "match.grade.telepathy.title": { ko: "텔레파시 통하는 사이", en: "Telepathic duo", ja: "以心伝心の仲" },
    "match.grade.telepathy.line": { ko: "거의 다 비슷해요! 웬만한 취향은 통하는 사이예요", en: "Almost identical! You agree on most things that matter", ja: "ほぼ同じ！だいたいの好みは通じ合うね" },
    "match.grade.buddy.title": { ko: "적당히 잘 맞는 단짝", en: "Well-matched buddies", ja: "ほどよく合う相棒" },
    "match.grade.buddy.line": { ko: "큰 방향은 같아요! 가끔 갈리는 지점이 대화거리가 돼요", en: "You're on the same page! Where you split makes for great conversation", ja: "大きな方向は同じ！分かれるところが会話のネタになるよ" },
    "match.grade.opposite.title": { ko: "매력적인 정반대 케미", en: "Opposites attract", ja: "正反対なのに相性バツグン" },
    "match.grade.opposite.line": { ko: "서로 달라서 더 재밌는 사이예요! 서로 이유를 물어보세요", en: "You're more fun because you're different! Ask each other why", ja: "違うからこそ面白い仲！お互いに理由を聞いてみましょう" },
    "match.grade.parallel.title": { ko: "달라도 너무 다른 평행우주", en: "Completely different universes", ja: "住む世界が違う二人" },
    "match.grade.parallel.line": { ko: "정반대의 취향! 친구에게 내 선택 이유를 하나만 물어봐요", en: "Total opposites! Ask your friend just one reason for their pick", ja: "正反対の好み！友達に選んだ理由をひとつ聞いてみて" },

    /* ── 14) 방 완주 카드 ─────────────────────────────────── */
    "clear.title": { ko: "{room} 완주", en: "{room} cleared", ja: "{room} クリア" },
    "clear.sub": { ko: "{n}장을 모두 넘겼어요", en: "You swiped all {n} cards", ja: "{n}枚すべてスワイプ完了！" },
    "clear.totalVotes": { ko: "총 투표 수", en: "Total votes", ja: "総投票数" },
    "clear.majorityHit": { ko: "다수파 적중률", en: "Majority hit rate", ja: "多数派的中率" },
    "clear.bestCombo": { ko: "최고 콤보", en: "Best combo", ja: "最高コンボ" },
    "clear.nextRoom": { ko: "다음 추천 방: {room}", en: "Next up: {room}", ja: "次におすすめの部屋：{room}" },
    "clear.askFriend": { ko: "친구 궁합", en: "Friend match", ja: "友達と相性診断" },
    "clear.postQuestion": { ko: "질문 올리기", en: "Post a question", ja: "質問を投稿する" },
    "clear.otherRoom": { ko: "다른 방 가기", en: "Go to another room", ja: "別の部屋へ" },
    "clear.replay": { ko: "이 방만 다시 보기", en: "Run this room back", ja: "この部屋だけもう一度" },
    "clear.resetAll": { ko: "전체 투표 초기화하고 처음부터", en: "Reset all votes and start over", ja: "すべての投票をリセットして最初から" },
    "clear.emptyTitle": { ko: "아직 이 조합엔 질문이 없어요", en: "No questions for this mix yet", ja: "この組み合わせにはまだ質問がありません" },
    "clear.emptySub": { ko: "다른 카테고리나 다른 방을 골라 보세요.", en: "Try another category or another room.", ja: "別のカテゴリや別の部屋を選んでみてください。" },
    "clear.roomList": { ko: "방 목록", en: "Room list", ja: "部屋一覧" },

    /* ── 15) 모달 (댓글·신고·알림·공유·친구·더보기·마감 결과) ── */
    "comment.title": { ko: "한줄 생각 · 댓글", en: "One-line thoughts · Comments", ja: "ひとこと・コメント" },
    "comment.placeholder": { ko: "한줄 생각 남기기…", en: "Leave a one-line thought…", ja: "ひとことを残す…" },
    "comment.send": { ko: "등록", en: "Post", ja: "登録" },
    "report.title": { ko: "신고 · 숨기기", en: "Report · Hide", ja: "通報・非表示" },
    "report.note": { ko: "서버에 올라온 질문·댓글 신고는 서버로 접수되고, 목록에서도 바로 숨겨져요.", en: "Reports on server questions and comments are sent to the server and hidden from your list right away.", ja: "サーバー上の質問・コメントの通報はサーバーに受理され、一覧からもすぐ非表示になります。" },
    "report.reasonLabel": { ko: "신고 사유 (하나만 고르기)", en: "Report reason (choose one)", ja: "通報理由（ひとつ選択）" },
    "report.reason.abuse": { ko: "욕설·비방", en: "Abuse", ja: "暴言・誹謗" },
    "report.reason.sexual": { ko: "성적·불쾌", en: "Sexual or offensive", ja: "性的・不快" },
    "report.reason.spam": { ko: "광고·도배", en: "Ads or spam", ja: "広告・スパム" },
    "report.reason.privacy": { ko: "개인정보", en: "Personal information", ja: "個人情報" },
    "report.hide": { ko: "신고 후 숨기기", en: "Report and hide", ja: "通報して非表示" },
    "report.block": { ko: "이 작성자 차단", en: "Block this author", ja: "この投稿者をブロック" },
    "notify.title": { ko: "알림 센터", en: "Notifications", ja: "通知センター" },
    "notify.readAll": { ko: "모두 읽음", en: "Mark all read", ja: "すべて既読" },
    "share.title": { ko: "결과 도장 카드", en: "Result stamp card", ja: "結果スタンプカード" },
    "share.copyText": { ko: "문구 복사", en: "Copy text", ja: "テキストをコピー" },
    "share.saveImage": { ko: "이미지 저장", en: "Save image", ja: "画像を保存" },
    "friend.title": { ko: "친구에게 물어보기", en: "Ask a friend", ja: "友達に聞いてみる" },
    "friend.note": { ko: "친구가 이 링크를 열면 질문 1장이 떠요 · 질문과 내 선택이 링크에 담겨 왕복해요", en: "Open the link and one question pops up · the question and my pick are packed into the link", ja: "友達がこのリンクを開くと質問が1枚表示されます・質問と自分の選択はリンクにそのまま入って届きます" },
    "friend.copyLink": { ko: "링크 복사하기", en: "Copy link", ja: "リンクをコピー" },
    "friend.flNext": { ko: "모달 닫고 다음 질문 →", en: "Close and go to the next question →", ja: "閉じて次の質問へ →" },
    "more.title": { ko: "더보기", en: "More", ja: "その他" },
    "final.title": { ko: "마감 결과", en: "Final results", ja: "締め切り結果" },
    "final.closedTag": { ko: "내 질문 마감", en: "My question closed", ja: "質問の締め切り" },
    "final.seeResult": { ko: "결과 보기", en: "See results", ja: "結果を見る" },
    "combo.title": { ko: "콤보 보너스 안내", en: "How combo bonuses work", ja: "コンボボーナスのしくみ" },
    "closed.end": { ko: "24시간이 지나 질문이 마감됐어요 · 피드에서 마감 결과를 확인하세요", en: "24 hours have passed and your question closed · check the final result in the feed", ja: "24時間が過ぎて質問が締め切られました・締め切り結果はフィードで確認してください" },

    /* ── 16) 피드 ─────────────────────────────────────────── */
    "feed.searchPlaceholder": { ko: "질문 · 작성자 · 제목 검색", en: "Search questions, authors, titles", ja: "質問・投稿者・タイトルを検索" },
    "feed.unvotedOnly": { ko: "미투표만 보기", en: "Unvoted only", ja: "未投票のみ" },
    /* r77.3: 피드 대청소 — 검색+필터 1줄 · [필터] 접힘 패널 */
    "feed.filter": { ko: "필터", en: "Filter", ja: "フィルター" },
    "feed.filterAria": { ko: "피드 필터 열기/닫기", en: "Open or close feed filters", ja: "フィードのフィルターを開く/閉じる" },
    "feed.filterActiveAria": { ko: "적용 중인 필터", en: "Active filters", ja: "適用中のフィルター" },
    /* ── 17) r77.1 토스트 다국어 신규 121키 (toast-i18n-dict.json new) ── */
    "toast.exampleFilled": { ko: "예시 질문을 채웠어요 · 살짝 고쳐도 좋아요", en: "Sample question filled in · feel free to tweak it", ja: "サンプル質問を入れたよ・少し直してもOK" },
    "toast.topicMatched": { ko: "주제를 {cat}로 맞췄어요", en: "Topic set to {cat}", ja: "トピックを{cat}に合わせたよ" },
    "toast.labelsChanged": { ko: "YES/NO 라벨을 찰지게 바꿨어요", en: "Swapped in punchier YES/NO labels", ja: "YES/NOラベルをいい感じに変えたよ" },
    "toast.hideUndone": { ko: "숨기기를 되돌렸어요", en: "Unhid it", ja: "非表示を戻したよ" },
    "toast.bundleAllOwned": { ko: "이미 전부 보유한 세트예요", en: "You already own the whole set", ja: "もうセットを全部持ってるよ" },
    "toast.bundleServerLocked": { ko: "서버 연결 중엔 세트 구매가 잠시 막혀 있어요 · 개별 구매를 이용해 주세요", en: "Set purchases are paused while the server connects · buy items one by one", ja: "サーバー接続中はセット購入が止まってるよ・単品購入を使ってね" },
    "toast.bundleBought": { ko: "세트 구매 완료 · {count}종 지급 · {price}코인 사용", en: "Set purchased · {count} items added · {price} coins spent", ja: "セット購入完了・{count}種を付与・{price}コイン使ったよ" },
    "toast.answerKing": { ko: "[열혈 답변왕] 칭호 해금", en: "[Hot Reply King] title unlocked", ja: "[熱血回答王]称号解放" },
    "toast.comboEmperor": { ko: "{head} +{amount} 코인 · [콤보 황제] 칭호 해금", en: "{head} +{amount} coins · [Combo Emperor] title unlocked", ja: "{head} +{amount}コイン・[コンボ皇帝]称号解放" },
    "toast.answerKingComboMaster": { ko: "[열혈 답변왕] · [콤보 장인] 칭호 해금 · +{amount} 코인", en: "[Hot Reply King] · [Combo Master] title unlocked · +{amount} coins", ja: "[熱血回答王]・[コンボマスター]称号解放・+{amount}コイン" },
    "toast.comboMaster": { ko: "{head} +{amount} 코인 · [콤보 장인] 칭호 해금", en: "{head} +{amount} coins · [Combo Master] title unlocked", ja: "{head} +{amount}コイン・[コンボマスター]称号解放" },
    "toast.comboBonusHead": { ko: "{head} 보너스 +{amount} 코인", en: "{head} bonus +{amount} coins", ja: "{head}ボーナス +{amount}コイン" },
    "toast.hiddenBadge": { ko: "히든 배지 해금 · [{badges}]", en: "Hidden badge unlocked · [{badges}]", ja: "隠しバッジ解放・[{badges}]" },
    "toast.holdCleared": { ko: "보류 초기화 완료 · 원래 순서로 돌아왔어요", en: "Hold list reset · back to the original order", ja: "保留をリセット完了・元の順番に戻ったよ" },
    "toast.passedBroughtFront": { ko: "패스한 {n}장을 앞으로 꺼냈어요", en: "Moved {n} passed cards to the front", ja: "パスした{n}枚を前に出したよ" },
    "toast.noHeldQuestions": { ko: "보류한 질문이 없어요", en: "No held questions", ja: "保留した質問はないよ" },
    "toast.heldToTop": { ko: "보류 질문을 맨 위로 불러왔어요 · {question}", en: "Held question brought to the top · {question}", ja: "保留した質問を一番上に呼び出したよ・{question}" },
    "toast.recentCleared": { ko: "최근 검색어 전체 지우기 완료", en: "Recent searches cleared", ja: "最近の検索履歴を全部消したよ" },
    "toast.achProgress": { ko: "{req} 달성 후 받을 수 있어요 · {cur} / {goal}{unit}", en: "Unlocks after {req} · {cur} / {goal}{unit}", ja: "{req}を達成すると受け取れるよ・{cur} / {goal}{unit}" },
    "toast.achLocked": { ko: "아직 달성하지 못했어요 · {req}", en: "Not unlocked yet · {req}", ja: "まだ達成してないよ・{req}" },
    "toast.achReward": { ko: "업적 달성 · {name} 획득!", en: "Achievement unlocked · got {name}!", ja: "実績達成・{name}をゲット！" },
    "toast.attendProgress": { ko: "{label}을 채우면 받을 수 있어요 · {done} / {total}일", en: "Complete {label} to claim · {done} / {total} days", ja: "{label}を満たすともらえるよ・{done} / {total}日" },
    "toast.myQ50Locked": { ko: "내 질문 50표를 달성하면 받을 수 있어요", en: "Reach 50 votes on your question to claim", ja: "自分の質問で50票集めるともらえるよ" },
    "toast.bonusClaimed": { ko: "이미 받은 보너스예요", en: "You've already claimed this bonus", ja: "もう受け取ったボーナスだよ" },
    "toast.condNotMet": { ko: "{label} 조건을 아직 못 채웠어요", en: "{label} isn't complete yet", ja: "{label}の条件がまだ足りてないよ" },
    "toast.helperLoadFail": { ko: "제보 도우미를 불러오지 못했어요", en: "Couldn't load the report helper", ja: "報告サポートを読み込めなかったよ" },
    "toast.nickDiceFail": { ko: "닉네임 주사위를 불러오지 못했어요", en: "Couldn't load the nickname dice", ja: "ニックネームのサイコロを読み込めなかったよ" },
    "toast.nicknameRolled": { ko: "닉네임: {nickname}", en: "Nickname: {nickname}", ja: "ニックネーム：{nickname}" },
    "toast.ageSet": { ko: "내 나이대: {age}", en: "My age group: {age}", ja: "自分の年代：{age}" },
    "toast.sfxPreview": { ko: "효과음 미리듣기 · {volume}%", en: "Sound preview · {volume}%", ja: "効果音を試聴・{volume}%" },
    "toast.stampSaved": { ko: "도장 이미지 저장", en: "Stamp image saved", ja: "スタンプ画像を保存したよ" },
    "toast.reportOfflineHidden": { ko: "신고를 서버로 못 보냈어요 · 이 기기에서만 숨겼어요", en: "Couldn't send the report to the server · hidden on this device only", ja: "通報をサーバーに送れなかったよ・この端末だけで非表示にしたよ" },
    "toast.hiddenReportQueued": { ko: "숨김 처리했어요 · 신고 접수는 연결되면 다시 시도돼요", en: "Hidden · the report will be retried when you're online", ja: "非表示にしたよ・通報は接続できたら再試行するね" },
    "toast.cantBlockSelf": { ko: "내 닉네임은 차단할 수 없어요", en: "You can't block your own nickname", ja: "自分のニックネームはブロックできないよ" },
    "toast.deleteNeedsServer": { ko: "서버에 연결되면 계정 삭제를 할 수 있어요", en: "You can delete your account once you're connected to the server", ja: "サーバーに接続できるとアカウント削除ができるよ" },
    "toast.restoredPlain": { ko: "복원했어요", en: "Restored", ja: "復元したよ" },
    "toast.questionRateLimited": { ko: "질문은 잠시 후에 더 올릴 수 있어요", en: "You can post more questions in a bit", ja: "質問はもう少ししたらまた投稿できるよ" },
    "toast.voteCooldown": { ko: "잠깐 쉬었다가 다시 넘겨 주세요", en: "Take a quick breather, then swipe again", ja: "ちょっと休んでからまたスワイプしてね" },
    "toast.reportDailyLimit": { ko: "신고는 하루 한도가 있어요", en: "You've reached today's report limit", ja: "通報は1日の上限に達したよ" },
    "toast.rateLimitedShort": { ko: "요청이 너무 많아요 · 잠시 후 다시", en: "Too many requests · try again in a sec", ja: "リクエストが多すぎるよ・少ししてからまたね" },
    "toast.cantReportSelf": { ko: "내 글·내 차단은 안 돼요", en: "You can't report or block your own content", ja: "自分の投稿やブロックはできないよ" },
    "toast.checkInput": { ko: "입력 내용을 확인해 주세요", en: "Please check what you entered", ja: "入力内容を確認してね" },
    "toast.bundleGiftOwned": { ko: "이미 보유한 번들이에요", en: "You already own this bundle", ja: "もうこのバンドルを持ってるよ" },
    "toast.alreadyOwnedResynced": { ko: "이미 보유한 아이템이에요 · 보유 목록을 새로 맞췄어요", en: "Already owned · your inventory has been refreshed", ja: "もう持ってるアイテムだよ・持ち物リストを最新にしたよ" },
    "toast.photoNextUpdate": { ko: "사진 첨부는 서버 버전 다음 업데이트에 열려요", en: "Photo uploads open in the next server update", ja: "写真添付はサーバー版の次のアップデートで解放されるよ" },
    "toast.coinShortCount": { ko: "코인이 {short}개 부족해요 · 필요 {need} / 보유 {have}", en: "{short} coins short · need {need} / you have {have}", ja: "コインが{short}枚足りないよ・必要 {need} / 所持 {have}" },
    "toast.hiddenDeviceDeleteMail": { ko: "이 기기에서 숨겼어요 · 서버 글 삭제는 문의 이메일로 요청해요", en: "Hidden on this device · request server deletion by email", ja: "この端末で非表示にしたよ・サーバー投稿の削除はお問い合わせメールでお願いね" },
    "toast.copyLinkManual": { ko: "링크를 길게 눌러 복사해 주세요", en: "Press and hold the link to copy it", ja: "リンクを長押ししてコピーしてね" },
    "toast.matchPick5": { ko: "질문 5개를 먼저 골라 주세요 ({picked}/5)", en: "Pick 5 questions first ({picked}/5)", ja: "まず質問を5つ選んでね ({picked}/5)" },
    "toast.matchLinkFail": { ko: "궁합 링크를 만들지 못했어요 · 질문을 조금 줄여 다시 시도해 주세요", en: "Couldn't create the match link · pick fewer questions and try again", ja: "マッチリンクを作れなかったよ・質問を少し減らしてもう一度試してね" },
    "toast.balanceLoadFail": { ko: "밸런스 100을 아직 불러오지 못했어요", en: "Couldn't load Balance 100 yet", ja: "バランス100をまだ読み込めなかったよ" },
    "toast.balancePackEmpty": { ko: "이 팩에는 문항이 없어요", en: "This pack has no questions", ja: "このパックには質問がないよ" },
    "toast.qrSaved": { ko: "QR 이미지 저장", en: "QR image saved", ja: "QR画像を保存したよ" },
    "toast.qrSaveFail": { ko: "QR 이미지를 저장하지 못했어요", en: "Couldn't save the QR image", ja: "QR画像を保存できなかったよ" },
    "toast.accountDeleted": { ko: "계정과 데이터를 삭제했어요", en: "Account and data deleted", ja: "アカウントとデータを削除したよ" },
    "toast.questionNotFound": { ko: "질문을 찾을 수 없어요", en: "Question not found", ja: "質問が見つからないよ" },
    "toast.editLocked": { ko: "표가 모여서 수정할 수 없어요 · 결과 조작 방지를 위해 잠겼어요", en: "Votes are in · editing is locked to keep results fair", ja: "票が集まったので・結果操作を防ぐため編集はロック中だよ" },
    "toast.noChanges": { ko: "바뀐 내용이 없어요", en: "Nothing changed", ja: "変わったところはないよ" },
    "toast.questionEdited": { ko: "질문을 수정했어요", en: "Question updated", ja: "質問を編集したよ" },
    "toast.editOwnOnly": { ko: "내 질문만 수정할 수 있어요", en: "You can only edit your own question", ja: "編集できるのは自分の質問だけだよ" },
    "toast.alreadyDeleted": { ko: "이미 삭제된 질문이에요", en: "This question is already deleted", ja: "もう削除された質問だよ" },
    "toast.restricted": { ko: "이용이 제한된 상태예요", en: "Your account is currently restricted", ja: "今は利用が制限された状態だよ" },
    "toast.deleteLocked": { ko: "표가 모여서 삭제할 수 없어요 · 결과 조작 방지를 위해 잠겼어요", en: "Votes are in · deletion is locked to keep results fair", ja: "票が集まったので・結果操作を防ぐため削除はロック中だよ" },
    "toast.questionDeletedWith": { ko: "질문을 삭제했어요 · 댓글 {comments} · 신고 {reports} 함께 정리", en: "Question deleted · {comments} comments · {reports} reports cleared too", ja: "質問を削除したよ・コメント{comments}・通報{reports}も一緒に整理したよ" },
    "toast.deleteOwnOnly": { ko: "내 질문만 삭제할 수 있어요", en: "You can only delete your own question", ja: "削除できるのは自分の質問だけだよ" },
    "toast.deleteFail": { ko: "삭제하지 못했어요 · 잠시 후 다시 시도해 주세요", en: "Couldn't delete · please try again shortly", ja: "削除できなかったよ・少ししてからもう一度試してね" },
    "toast.appealSent": { ko: "제보 완료 · 확인 후 필터를 조정할게요", en: "Report sent · we'll review it and adjust the filter", ja: "報告完了・確認してフィルターを調整するね" },
    "toast.appealNeedServer": { ko: "서버 연결이 필요해요 · 잠시 후 다시 시도해 주세요", en: "Server connection needed · please try again shortly", ja: "サーバー接続が必要だよ・少ししてからもう一度試してね" },
    "toast.appealDailyLimit": { ko: "오늘은 이미 5건 제보했어요", en: "You've already sent 5 reports today", ja: "今日はもう5件報告したよ" },
    "toast.appealUnavailable": { ko: "지금은 제보를 받을 수 없어요", en: "Reports aren't open right now", ja: "今は報告を受け付けていないよ" },
    "toast.appealAlready": { ko: "이미 제보한 내용이에요", en: "You've already reported this", ja: "もう報告済みの内容だよ" },
    "toast.appealFail": { ko: "제보를 보내지 못했어요 · 잠시 후 다시 시도해 주세요", en: "Couldn't send the report · please try again shortly", ja: "報告を送れなかったよ・少ししてからもう一度試してね" },
    "toast.copied": { ko: "복사 완료!", en: "Copied!", ja: "コピーしたよ" },
    "toast.copiedWith": { ko: "복사 완료! · {what}", en: "Copied! · {what}", ja: "コピーしたよ・{what}" },
    "toast.copyExtraPaste": { ko: "친구에게 붙여넣어 보내 보세요", en: "paste it and send it to a friend", ja: "貼り付けて友達に送ってみて" },
    "toast.copyExtraSend": { ko: "친구에게 보내 보세요", en: "send it to a friend", ja: "友達に送ってみて" },
    "toast.copyExtraBackup": { ko: "백업 코드 · 메모장에 저장해 두세요", en: "backup code · save it in your notes", ja: "バックアップコード・メモに保存しておいてね" },
    "toast.copyExtraWrap": { ko: "결산 문구", en: "Wrapped caption", ja: "まとめ文" },
    "toast.copyExtraEmbed": { ko: "임베드 코드", en: "embed code", ja: "埋め込みコード" },
    "toast.copyExtraShortScript": { ko: "숏폼 대본", en: "short-form script", ja: "ショート動画の台本" },
    "toast.sfxOn": { ko: "효과음 켜짐", en: "Sound effects on", ja: "効果音オン" },
    "toast.sfxOff": { ko: "효과음 꺼짐", en: "Sound effects off", ja: "効果音オフ" },
    "toast.hapticOn": { ko: "진동 피드백 켜짐", en: "Haptic feedback on", ja: "振動フィードバックオン" },
    "toast.hapticOff": { ko: "진동 피드백 꺼짐", en: "Haptic feedback off", ja: "振動フィードバックオフ" },
    "toast.skinViewAsk": { ko: "질문자 스킨으로 보기", en: "Viewing with the asker's skin", ja: "質問者のスキンで表示するね" },
    "toast.skinViewMine": { ko: "내 스킨으로 보기 · 모든 카드에 내 장착 스킨 적용", en: "Viewing with my skin · my equipped skin on every card", ja: "自分のスキンで表示・全カードに装備スキンを適用" },
    "toast.sfxMuted": { ko: "효과음 무음 · 0%", en: "Sound effects muted · 0%", ja: "効果音ミュート・0%" },
    "toast.sfxVolume": { ko: "효과음 볼륨 {v}%", en: "Sound effects volume {v}%", ja: "効果音の音量 {v}%" },
    "toast.mailReportFilled": { ko: "메일 앱으로 제보 내용을 채웠어요 · {email}", en: "Report prefilled in your mail app · {email}", ja: "メールアプリに報告内容を入れたよ・{email}" },
    "toast.sfxLoadFail": { ko: "타격음을 불러오지 못했어요 · 잠시 뒤 다시 시도해 주세요", en: "Couldn't load the hit sound · try again in a moment", ja: "打撃音を読み込めなかったよ・少ししてからもう一度試してね" },
    "toast.sfxMuteNote": { ko: "무음 설정이에요 · 미리듣기는 이번 한 번만 소리를 켜서 들려드려요", en: "You're muted · this preview plays once with sound on", ja: "消音中だよ・試聴は今回だけ音を出して鳴らすね" },
    "toast.photoType": { ko: "사진은 JPG·PNG·WebP·GIF만 올릴 수 있어요", en: "Photos can be JPG, PNG, WebP, or GIF only", ja: "写真はJPG・PNG・WebP・GIFのみアップロードできるよ" },
    "toast.photoSize": { ko: "사진은 2MB 이하만 올릴 수 있어요", en: "Photos must be 2MB or smaller", ja: "写真は2MB以下だけだよ" },
    "toast.photoNameBanned": { ko: "사진 파일명에 금지어가 있어요", en: "The file name has a blocked word", ja: "写真のファイル名に禁止ワードがあるよ" },
    "toast.promoSpam": { ko: "홍보·연락처 도배가 감지됐어요", en: "Promo or contact spam detected", ja: "宣伝・連絡先のスパムを検出したよ" },
    "toast.reportHiddenQueued": { ko: "신고 접수 · 운영자 확인 중이에요 · 목록에서 숨겼어요", en: "Report sent · under review · hidden from your list", ja: "通報受付・運営が確認中・リストから非表示にしたよ" },
    "toast.reportAlreadyHidden": { ko: "이미 접수된 신고예요 · 이 기기에서도 숨겼어요", en: "Already reported · hidden on this device too", ja: "すでに通報済み・この端末でも非表示にしたよ" },
    "toast.reportSent": { ko: "신고 접수됐어요 · 운영자가 확인해요", en: "Report sent · our team will review it", ja: "通報を受け付けたよ・運営が確認するね" },
    "toast.blockedServer": { ko: "차단했어요 · 이 기기와 내 피드에서 안 보여요", en: "Blocked · hidden here and in your feed", ja: "ブロックしたよ・この端末とフィードで非表示になるよ" },
    "toast.blockedAuthor": { ko: "'{author}' 차단했어요 · 내 기기에서만", en: "Blocked '{author}' · on this device only", ja: "「{author}」をブロックしたよ・この端末だけ" },
    "toast.blockedLocal": { ko: "차단했어요 · 내 기기에서만", en: "Blocked · on this device only", ja: "ブロックしたよ・この端末だけ" },
    "toast.backupBadCode": { ko: "올바른 SSEUK1: 백업 코드가 아니에요", en: "That's not a valid SSEUK1: backup code", ja: "正しいSSEUK1:バックアップコードじゃないよ" },
    "toast.missionAllAnswerKing": { ko: "오늘 미션 올클리어! +3 코인 · [열혈 답변왕] 칭호 해금", en: "Today's missions all cleared! +3 coins · [Hot Reply King] title unlocked", ja: "今日のミッション全部クリア！+3コイン・[熱血回答王]称号解放" },
    "toast.daily5AnswerKing": { ko: "오늘의 5문제 +5 코인 · [열혈 답변왕] 칭호 해금", en: "Today's 5 questions +5 coins · [Hot Reply King] title unlocked", ja: "今日の5問 +5コイン・[熱血回答王]称号解放" },
    "toast.daily5BonusOnly": { ko: "오늘의 5문제 보너스 +5 코인", en: "Today's 5-question bonus +5 coins", ja: "今日の5問ボーナス +5コイン" },
    "toast.pickPlus1": { ko: "{pick} · 내 픽 +1 코인", en: "{pick} · my pick +1 coin", ja: "{pick}・自分の答え +1コイン" },
    "toast.unlockComboEmperor": { ko: " · [콤보 황제] 칭호 해금", en: " · [Combo Emperor] title unlocked", ja: "・[コンボ皇帝]称号解放" },
    "toast.unlockComboMaster": { ko: " · [콤보 장인] 칭호 해금", en: " · [Combo Master] title unlocked", ja: "・[コンボマスター]称号解放" },
    "toast.tmsgComboBase": { ko: "{head} +{amount} 코인{unlock} · {base}", en: "{head} +{amount} coins{unlock} · {base}", ja: "{head} +{amount}コイン{unlock}・{base}" },
    "toast.tmsgComboPick": { ko: "{head} +{amount} 코인{unlock} · {pick} · 내 픽", en: "{head} +{amount} coins{unlock} · {pick} · my pick", ja: "{head} +{amount}コイン{unlock}・{pick}・自分の答え" },
    "toast.suffixMissionClearer": { ko: " · [미션 클리어러] 칭호 해금", en: " · [Mission Clearer] title unlocked", ja: "・[ミッションクリア王]称号解放" },
    "toast.suffixThreeOnly": { ko: " · 오늘 3장만! +5 코인", en: " · Just 3 cards today! +5 coins", ja: "・今日は3枚だけ！+5コイン" },
    "toast.suffixHiddenBadge": { ko: " · 히든 배지 해금 [{badges}]", en: " · Hidden badge unlocked [{badges}]", ja: "・隠しバッジ解放 [{badges}]" },
    "toast.suffixStreak": { ko: " · 연속 {n}일 올클리어", en: " · {n}-day clear streak", ja: "・{n}日連続クリア" },
    "toast.suffixStreakBonus": { ko: " · 보너스 +{coins} 코인", en: " · bonus +{coins} coins", ja: "・ボーナス +{coins}コイン" },
    "toast.suffixGrit": { ko: " · [끈기왕] 칭호 해금", en: " · [Grit King] title unlocked", ja: "・[根性王]称号解放" },
    "toast.suffixConsistency": { ko: " · [전설의 꾸준함] 칭호 해금", en: " · [Legend of Consistency] title unlocked", ja: "・[伝説の継続]称号解放" },
    "toast.headLegend": { ko: "{combo}연속 · 전설", en: "{combo}-streak · Legend", ja: "{combo}連続・伝説" },
    "toast.headGem": { ko: "{combo}연속 · 젬", en: "{combo}-streak · Gem", ja: "{combo}連続・ジェム" },
    "toast.headEmperor": { ko: "{combo}연속 · 콤보 황제", en: "{combo}-streak · Combo Emperor", ja: "{combo}連続・コンボ皇帝" },
    "toast.headCombo": { ko: "{combo}연속 콤보", en: "{combo}-streak combo", ja: "{combo}連続コンボ" },
    /* ── 30) r77.2 덱·결과·완주 보조 라벨 + 나이대·주제 런타임 라벨 (apply_r772_i18n.py) ── */
    "age.all": { ko: "전연령", en: "All ages", ja: "全年齢" },
    "age.10": { ko: "10대", en: "Teens", ja: "10代" },
    "age.20": { ko: "20대", en: "20s", ja: "20代" },
    "age.30": { ko: "30대", en: "30s", ja: "30代" },
    "age.40": { ko: "40대+", en: "40s+", ja: "40代+" },
    "cat.all": { ko: "전체", en: "All", ja: "すべて" },
    "cat.spend": { ko: "소비", en: "Spending", ja: "消費" },
    "cat.love": { ko: "연애", en: "Dating", ja: "恋愛" },
    "cat.work": { ko: "직장", en: "Work", ja: "仕事" },
    "cat.people": { ko: "인간관계", en: "Relationships", ja: "人間関係" },
    "cat.daily": { ko: "일상", en: "Daily", ja: "日常" },
    "cat.balance": { ko: "밸런스", en: "Balance", ja: "バランス" },
    "toast.copyExtraReport": { ko: "제보 내용", en: "report details", ja: "報告内容" },
    "deck.backList": { ko: "방 목록", en: "Rooms", ja: "一覧" },
    "deck.roomTitleAll": { ko: "전체 핫방", en: "Trending", ja: "トレンド" },
    "deck.catRoom": { ko: "{cat} 방", en: "{cat} room", ja: "{cat}の部屋" },
    "deck.progHold": { ko: "보류 {n}장", en: "{n} on hold", ja: "保留{n}枚" },
    "deck.progDone": { ko: "완주 ✓", en: "All done ✓", ja: "コンプリート ✓" },
    "deck.holdClear": { ko: "보류함 {n} · 초기화", en: "On hold {n} · reset", ja: "保留{n}・リセット" },
    "deck.passedBox": { ko: "패스함 ({n})", en: "Passed ({n})", ja: "パス済み（{n}）" },
    "deck.holdClearTitle": { ko: "보류 초기화 — 패스 목록을 비우고 원래 순서로", en: "Clear holds — empty the pass list and restore the original order", ja: "保留をリセット — パスした札を空にして元の順に戻す" },
    "deck.passBoxTitle": { ko: "패스한 카드 보류함", en: "Cards you passed (on hold)", ja: "パスしたカードの保留箱" },
    "deck.holdNextTitle": { ko: "다음 보류 질문 · {q}", en: "Next held question · {q}", ja: "次の保留質問・{q}" },
    "deck.holdBarAria": { ko: "보류 {n}장 · 다음 질문 {q} · 바로 투표 · 전체 복귀", en: "{n} on hold · next: {q} · vote now · restore all", ja: "保留{n}枚・次の質問 {q}・今すぐ投票・全復元" },
    "deck.holdBarAriaEmpty": { ko: "보류함", en: "Held cards", ja: "保留箱" },
    "deck.holdJump": { ko: "바로 투표", en: "Vote now", ja: "今すぐ投票" },
    "deck.holdJumpTitle": { ko: "다음 보류 질문을 스택 맨 위로 불러와 바로 투표", en: "Bring the next held question to the top and vote right away", ja: "次の保留質問を一番上に呼び出してすぐ投票" },
    "deck.holdJumpAria": { ko: "다음 보류 질문 바로 투표", en: "Vote on the next held question", ja: "次の保留質問にすぐ投票" },
    "deck.holdRestore": { ko: "전체 복귀", en: "Restore all", ja: "全復元" },
    "deck.holdRestoreTitle": { ko: "보류를 풀고 원래 카드 순서로 복귀", en: "Release holds and return to the original card order", ja: "保留を解いて元のカード順に戻す" },
    "deck.holdRestoreAria": { ko: "보류 해제 · 전체 순서 복귀", en: "Release holds · restore full order", ja: "保留解除・全順序に復元" },
    "deck.anon": { ko: "익명", en: "Anonymous", ja: "匿名" },
    "deck.reportHide": { ko: "신고·숨기기", en: "Report · Hide", ja: "通報・非表示" },
    "deck.photoAlt": { ko: "첨부 사진", en: "Attached photo", ja: "添付写真" },
    "deck.joined": { ko: "참여 {n}명", en: "{n} voted", ja: "{n}人が参加" },
    "deck.sample": { ko: "예시", en: "Sample", ja: "例" },
    "deck.closedTag": { ko: "마감", en: "Closed", ja: "締切" },
    "deck.joinedLive": { ko: "참여 진행 중 · 마감 후 공개", en: "Voting in progress · revealed after 24h", ja: "投票受付中・締切後に公開" },
    "deck.swipeUpPass": { ko: "위로 쓱 = 패스", en: "Swipe up to skip", ja: "上スワイプでパス" },
    "deck.ownClosed": { ko: "마감됨", en: "Closed", ja: "受付終了" },
    "deck.ownLive": { ko: "진행 중 · {time}", en: "Live · {time}", ja: "受付中・{time}" },
    "deck.timeLeft": { ko: "남은 시간 {t}", en: "{t} left", ja: "残り{t}" },
    "deck.remainUnder1": { ko: "1분 미만", en: "Under 1 min", ja: "1分未満" },
    "deck.remainHM": { ko: "{h}시간 {m}분", en: "{h}h {m}m", ja: "{h}時間{m}分" },
    "deck.remainM": { ko: "{m}분", en: "{m} min", ja: "{m}分" },
    "deck.comboN": { ko: "{n}연속", en: "{n}-streak", ja: "{n}連続" },
    "deck.coinPlus": { ko: "+{n} 코인", en: "+{n} coins", ja: "+{n}コイン" },
    "deck.finalAfterClose": { ko: "진행 중 · 마감 후 최종 결과 공개", en: "In progress · final result after 24h", ja: "受付中・締切後に最終結果を公開" },
    "deck.minority": { ko: "소수파 {pct}%", en: "Minority {pct}%", ja: "少数派 {pct}%" },
    "deck.resolvedHit": { ko: "실제 결과 적중", en: "Called it right", ja: "結果的中" },
    "deck.resolvedMiss": { ko: "아쉬운 빗나감", en: "Missed this one", ja: "あと一歩で外れ" },
    "deck.majorityHitPct": { ko: "다수파 적중 {pct}%", en: "Nailed the majority {pct}%", ja: "多数派と同じ！ {pct}%" },
    "deck.conviction": { ko: "소신파 {pct}%", en: "Stuck to your pick {pct}%", ja: "信念派 {pct}%" },
    "deck.closeVs": { ko: "50:50 초박빙 VS", en: "50:50 nail-biter", ja: "50:50の大接戦" },
    "deck.demoServerClosed": { ko: "서버 집계 기준 · 24시간 마감된 질문의 최종 결과예요", en: "Server tally · final result of a question closed after 24h", ja: "サーバー集計・24時間で締め切った質問の最終結果です" },
    "deck.demoSampleServer": { ko: "예시 질문 샘플 · 참여 수·%는 실제 투표가 아닌 샘플이에요", en: "Sample question · votes and % are demo values, not real votes", ja: "サンプル質問・参加数と％は実際の投票ではないサンプルです" },
    "deck.demoLocal": { ko: "로컬 임시 저장 모드 · 참여 수·%는 예시 값이에요", en: "Local-only mode · votes and % are sample values", ja: "ローカル保存モード・参加数と％はサンプル値です" },
    "deck.votesFmt": { ko: "{label} {n}표", en: "{label} {n} votes", ja: "{label} {n}票" },
    "deck.myPick": { ko: "내 픽", en: "My pick", ja: "自分の答え" },
    "deck.myChoice": { ko: "내 선택: {label}", en: "My pick: {label}", ja: "私の答え：{label}" },
    "deck.peerQ": { ko: "우리 또래는?", en: "People your age?", ja: "同年代は？" },
    "deck.peerSame": { ko: "전체와 같아요", en: "Same as overall", ja: "全体と同じ" },
    "deck.peerDiff": { ko: "전체보다 {diff}%", en: "{diff}% vs overall", ja: "全体より{diff}%" },
    "deck.peerUnset": { ko: "내 세대를 설정하면 또래 비교를 보여드려요", en: "Set your age group to see how your peers voted", ja: "年代を設定すると同年代との比較が見られます" },
    "deck.oppBest": { ko: "반대편 베스트 · {label}", en: "Best of the other side · {label}", ja: "反対側のベスト・{label}" },
    "deck.splitTitle": { ko: "나이대별 갈림표 (YES %)", en: "Split by age (YES %)", ja: "年代別の割合（YES %）" },
    "deck.splitTitleShort": { ko: "나이대별 갈림표", en: "Split by age", ja: "年代別の割合" },
    "deck.revealLater": { ko: "마감 후 공개", en: "Revealed after 24h", ja: "締切後に公開" },
    "deck.myAge": { ko: "내 나이: {age}", en: "My age: {age}", ja: "私の年代：{age}" },
    "deck.liveLock": { ko: "24시간이 지나면 최종 결과와 나이대별 갈림표가 공개돼요", en: "Final results and the age breakdown open after 24 hours", ja: "24時間後に最終結果と年代別の割合が公開されます" },
    "deck.comboLegendPay": { ko: "전설 콤보 +{n} 코인", en: "Legend combo +{n} coins", ja: "伝説コンボ +{n}コイン" },
    "deck.comboGemPay": { ko: "젬 콤보 +{n} 코인", en: "Gem combo +{n} coins", ja: "ジェムコンボ +{n}コイン" },
    "deck.comboBonusPay": { ko: "콤보 보너스 +{n} 코인", en: "Combo bonus +{n} coins", ja: "コンボボーナス +{n}コイン" },
    "deck.badgeMission": { ko: "오늘 미션 올클리어 +3코인", en: "All daily missions cleared +3 coins", ja: "今日のミッション全クリア +3コイン" },
    "deck.badgeDaily5": { ko: "오늘의 5문제 완주 +5코인", en: "Today's 5 questions done +5 coins", ja: "今日の5問クリア +5コイン" },
    "deck.badgeAllClear": { ko: "4방 올클리어 +5코인", en: "All 4 rooms cleared +5 coins", ja: "4部屋コンプ +5コイン" },
    "deck.badgeCatClear": { ko: "전 주제 마스터 +5코인", en: "All topics mastered +5 coins", ja: "全トピック制覇 +5コイン" },
    "deck.badgeMini3": { ko: "오늘 3장만! +5코인", en: "Just 3 today! +5 coins", ja: "今日は3枚だけ！+5コイン" },
    "deck.viewResults": { ko: "완주 결과 보기", en: "See room results", ja: "クリア結果を見る" },
    "deck.swipeHintDone": { ko: "← → 스와이프로 완주 결과 보기", en: "Swipe ← → to see room results", ja: "← → スワイプでクリア結果を見る" },
    "deck.sponsoredTag": { ko: "[협찬]", en: "[Ad]", ja: "[PR]" },
    "deck.helpTitle": { ko: "키보드 단축키 (?)", en: "Keyboard shortcuts (?)", ja: "キーボードショートカット (?)" },
    "deck.filterToggle": { ko: "카테고리 열기/닫기", en: "Open/close categories", ja: "カテゴリを開く/閉じる" },
    "deck.progressAria": { ko: "방 진행률", en: "Room progress", ja: "部屋の進捗" },
    "deck.sealPreviewAria": { ko: "장착 도장 미리보기", en: "Preview of your equipped stamp", ja: "装着スタンプのプレビュー" },
    "deck.undoTitle": { ko: "되돌리기 (Z)", en: "Undo (Z)", ja: "元に戻す (Z)" },
    "deck.passTitle": { ko: "패스 — 이 카드를 맨 뒤로 (↑)", en: "Pass — move this card to the back (↑)", ja: "パス — このカードを最後尾へ (↑)" },
    "deck.passAria": { ko: "이 카드 패스하고 맨 뒤로", en: "Pass this card to the back", ja: "このカードをパスして最後尾へ" },
    "deck.commentOpen": { ko: "댓글 열기", en: "Open comments", ja: "コメントを開く" },
    "deck.celebVoteTitle": { ko: "첫 투표 완료!", en: "First vote in!", ja: "初投票クリア！" },
    "deck.celebVoteSub": { ko: "배심원 데뷔 · 첫 도장을 찍었어요", en: "Jury debut · you stamped your first pick", ja: "陪審員デビュー・初スタンプを押しました" },
    "deck.celebPostTitle": { ko: "첫 질문 올리기 성공!", en: "First question posted!", ja: "初めての質問を投稿！" },
    "deck.celebPostSub": { ko: "질문 메이커 · 친구들의 답을 기다려요", en: "Question maker · waiting for friends to answer", ja: "質問メーカー・友達の答えを待ってみよう" },
    "deck.celebCommentTitle": { ko: "첫 댓글 등록!", en: "First comment posted!", ja: "初コメント投稿！" },
    "deck.celebCommentSub": { ko: "첫 한 줄 생각을 남겼어요", en: "You left your first one-liner", ja: "初めてのひとこと感想を残しました" },

    /* ── 18) r77.3 칭호·나 정리 — 프로필 최상단 · 컴팩트 요약 스트립 · 1줄 아코디언 헤더 ── */
    "me.accOpen": { ko: "펼치기", en: "Open", ja: "開く" },
    "me.accClose": { ko: "접기", en: "Close", ja: "閉じる" },
    "me.titles": { ko: "칭호 컬렉션", en: "Title collection", ja: "称号コレクション" },
    "me.titlesPct": { ko: "해금 {n}/{t} · {p}%", en: "Unlocked {n}/{t} · {p}%", ja: "解放 {n}/{t}・{p}%" },
    "me.stat": { ko: "내 기록 · 성향", en: "My record · traits", ja: "記録・傾向" },
    "me.statSum": { ko: "투표 {v} · {tier}", en: "{v} votes · {tier}", ja: "投票 {v}・{tier}" },
    "me.ach": { ko: "업적 · 히든 배지", en: "Achievements · hidden badges", ja: "実績・隠しバッジ" },
    "me.achSum": { ko: "업적 {a}/{b} · 히든 {h}/{t}", en: "Achievements {a}/{b} · Hidden {h}/{t}", ja: "実績 {a}/{b}・隠し {h}/{t}" },
    "me.match": { ko: "친구와 가치관 궁합 테스트", en: "Values match test with a friend", ja: "友達との価値観マッチテスト" },
    "me.set": { ko: "소리 · 진동 · 설정", en: "Sound · haptics · settings", ja: "サウンド・振動・設定" },
    "me.setSum": { ko: "볼륨 {v}% · 진동 {s}", en: "Volume {v}% · Haptics {s}", ja: "音量 {v}%・振動 {s}" },
    "me.setOn": { ko: "켜짐", en: "On", ja: "オン" },
    "me.setOff": { ko: "꺼짐", en: "Off", ja: "オフ" },
    "me.bak": { ko: "내 기록 백업 · 복원", en: "Back up · restore my record", ja: "記録のバックアップ・復元" },
    "me.bug": { ko: "버그 제보", en: "Report a bug", ja: "バグ報告" },
    "me.sumOwned": { ko: "수집 도감 {t}종 중 {o}종", en: "Collection {o} of {t}", ja: "図鑑 {t}種中 {o}種" },
    "me.sumTopic": { ko: "{cat} 과몰입러 {p}%", en: "{cat} enthusiast {p}%", ja: "{cat}没頭タイプ {p}%" },
    "me.sumNoVote": { ko: "아직 투표 전", en: "No votes yet", ja: "まだ投票なし" },
    "me.sumDay": { ko: "D+{d}일", en: "Day {d}", ja: "{d}日目" },

    /* ──────────────────────────────────────────────────────────
     * r79.0 (v1.5.0) — 누락 키 22 + 하드코딩 UI 키 130개 (생성: apply_i18n_v15.py)
     * ────────────────────────────────────────────────────────── */
    /* r79.0 — r78.0 / r77.9 가 T() 로 감쌌으나 v1.4.0 팩에 없던 키 22개 (EN·JA 한국어 폴백 해소) */
    "r779.among": { ko: "참여자 중", en: "voters chose", ja: "参加者のうち" },
    "r779.splitTitle": { ko: "나이대별 결과 · 참여자 중 YES 비율", en: "By age · share of YES among voters", ja: "年代別の結果・参加者のうちYESの割合" },
    "r779.amongYes": { ko: "참여자 중 YES", en: "voters answered YES", ja: "参加者のうちYES" },
    "r779.ageCap": { ko: "나이대별 · 각 나이대 참여자 중 YES 비율", en: "By age · share of YES among voters in each age group", ja: "年代別・各年代の参加者のうちYESの割合" },
    "r779.voteForResult": { ko: "투표 후 결과 공개", en: "Results after you vote", ja: "投票後に結果を公開" },
    "r779.needAll": { ko: "질문과 NO·YES 라벨을 모두 적어 주세요", en: "Please fill in the question and both NO and YES labels", ja: "質問とNO・YESラベルをすべて入力してください" },
    "post.duplicate": { ko: "이미 올린 질문이에요 · 최근 질문과 같거나 비슷해요", en: "You already posted this · it's the same as or similar to a recent question", ja: "すでに投稿した質問です・最近の質問と同じかよく似ています" },
    "r779.offlineQuiet": { ko: "서버 연결이 잠시 불안정해요 · 이 기기에 저장하며 조용히 다시 연결할게요", en: "Server connection is a little unstable · saving on this device and reconnecting quietly", ja: "サーバー接続が一時的に不安定です・この端末に保存しながら静かに再接続します" },
    "toast.boostSoon": { ko: "서버 전체 부스트는 준비 중이에요", en: "Boost for all users is coming soon", ja: "サーバー全体のブーストは準備中です" },
    "toast.longPressSave": { ko: "이미지를 길게 눌러 저장해 주세요", en: "Press and hold the image to save it", ja: "画像を長押しして保存してください" },
    "post.cooldown": { ko: "연속 작성은 {n}초 뒤에 다시 올릴 수 있어요 · 남은 {n}초", en: "You can post again in {n} seconds · {n}s left", ja: "{n}秒後にまた投稿できます・残り{n}秒" },
    "r779.countLoading": { ko: "집계 불러오는 중…", en: "Loading the tally…", ja: "集計を読み込み中…" },
    "r779.countZero": { ko: "첫 투표를 기다리는 중", en: "Waiting for the first vote", ja: "最初の投票を待っています" },
    "r779.countLow": { ko: "의견 모으는 중 ({n}표)", en: "Gathering opinions ({n} votes)", ja: "意見を募集中（{n}票）" },
    "r779.ageLock": { ko: "10표부터 나이대별 갈림표가 공개돼요", en: "The age breakdown opens from 10 votes", ja: "10票から年代別の割合が公開されます" },
    "r779.syncFail": { ko: "서버에 아직 저장 안 됐어요", en: "Not saved to the server yet", ja: "まだサーバーに保存されていません" },
    "r779.syncMore": { ko: "외 {n}건", en: "+{n} more", ja: "ほか{n}件" },
    "r779.syncRetry": { ko: "다시 보내기", en: "Send again", ja: "再送する" },
    "r779.syncUndo": { ko: "되돌리기", en: "Undo", ja: "元に戻す" },
    "r779.syncSending": { ko: "보내는 중…", en: "Sending…", ja: "送信中…" },
    "r779.syncOk": { ko: "서버에 저장했어요", en: "Saved to the server", ja: "サーバーに保存しました" },
    "r779.syncUndone": { ko: "되돌렸어요 · 서버에 저장되지 않아 취소했어요", en: "Reverted · cancelled before it was saved to the server", ja: "取り消しました・サーバーに保存されていないためキャンセルしました" },

    /* hdr — 헤더 버튼 title·aria (정적 HTML, data-i18n-title/aria 로 연결) */
    "hdr.meOpen": { ko: "내 칭호·나 열기", en: "Open Titles & Me", ja: "称号・マイページを開く" },
    "hdr.policy": { ko: "약관·정책·내 기기 관리", en: "Terms · policies · device data", ja: "規約・ポリシー・端末の管理" },
    "hdr.sfxToggle": { ko: "효과음 켜기/끄기", en: "Turn sound effects on or off", ja: "効果音のオン・オフ" },
    "hdr.coinInfo": { ko: "슥틱코인 안내", en: "About SSEUKTIK Coin", ja: "SSEUKTIKコインの案内" },
    "hdr.coinAria": { ko: "슥틱코인 안내 · 보유 코인 보기", en: "About SSEUKTIK Coin · view your balance", ja: "SSEUKTIKコインの案内・所持コインを見る" },
    "hdr.saved": { ko: "표 저장 완료", en: "Votes saved", ja: "投票を保存しました" },

    /* hdr.badge — 서버 상태 배지 4상태 × (long·short·aria) + 사유 꼬리 + 사유 6문장(r780ErrReason) */
    "hdr.badge.local.long": { ko: "로컬 모드", en: "Local mode", ja: "ローカルモード" },
    "hdr.badge.local.short": { ko: "로컬", en: "Local", ja: "ローカル" },
    "hdr.badge.local.aria": { ko: "로컬 저장 모드 · 이 기기에만 임시 저장", en: "Local mode · saved on this device only", ja: "ローカル保存モード・この端末にのみ一時保存" },
    "hdr.badge.connecting.long": { ko: "연결 중", en: "Connecting", ja: "接続中" },
    "hdr.badge.connecting.short": { ko: "연결", en: "Link", ja: "接続" },
    "hdr.badge.connecting.aria": { ko: "서버 연결 중", en: "Connecting to the server", ja: "サーバーに接続中" },
    "hdr.badge.server.long": { ko: "서버 연결", en: "Server link", ja: "サーバー接続" },
    "hdr.badge.server.short": { ko: "서버", en: "Server", ja: "サーバー" },
    "hdr.badge.server.aria": { ko: "서버 연결됨", en: "Connected to the server", ja: "サーバーに接続済み" },
    "hdr.badge.offline.long": { ko: "오프라인", en: "Offline", ja: "オフライン" },
    "hdr.badge.offline.short": { ko: "오프", en: "Off", ja: "オフ" },
    "hdr.badge.offline.aria": { ko: "서버 연결 안 됨 · 로컬 임시 저장 중", en: "Not connected · saving locally for now", ja: "サーバー未接続・ローカルに一時保存中" },
    "hdr.reason": { ko: "사유: {r}", en: "reason: {r}", ja: "理由：{r}" },
    "hdr.err.captcha": { ko: "보안 확인을 기다리는 중이에요", en: "Waiting for the security check", ja: "セキュリティ確認を待っています" },
    "hdr.err.auth": { ko: "서버 인증을 준비하고 있어요", en: "Preparing server sign-in", ja: "サーバー認証を準備しています" },
    "hdr.err.busy": { ko: "서버가 잠시 바빠요", en: "The server is busy for a moment", ja: "サーバーが一時的に混み合っています" },
    "hdr.err.http4": { ko: "서버가 요청을 잠시 받지 않아요", en: "The server can't take requests right now", ja: "サーバーが一時的にリクエストを受け付けていません" },
    "hdr.err.network": { ko: "네트워크 연결을 확인해 주세요", en: "Please check your network connection", ja: "ネットワーク接続を確認してください" },
    "hdr.err.other": { ko: "연결이 잠시 끊겼어요", en: "The connection dropped for a moment", ja: "接続が一時的に切れました" },

    /* onboarding — 동의 모달 링크 줄(r78.0 하드코딩) */
    "onboarding.linkTail": { ko: "에서 전문을 볼 수 있어요", en: "· full text at the links", ja: "の全文はこちらで確認できます" },
    "onboarding.linkNote": { ko: "이용약관·개인정보처리방침에서 전문을 볼 수 있어요", en: "Read the full text in the Terms of Service and Privacy Policy", ja: "利用規約・プライバシーポリシーの全文はこちらで確認できます" },

    /* lobby — 로비(오늘의 5문제 바·주제별 입장·거의 다 왔어요·밸런스 카드·궁합 초대·하단 링크) */
    "lobby.daily5Short": { ko: "오늘의 5문제", en: "Today's 5 questions", ja: "今日の5問" },
    "lobby.daily10Short": { ko: "오늘의 10문제", en: "Today's 10 questions", ja: "今日の10問" },
    "lobby.done": { ko: "완료", en: "Done", ja: "完了" },
    "lobby.coinReward": { ko: "+{n} 코인", en: "+{n} coins", ja: "+{n}コイン" },
    "lobby.streakAria": { ko: "오늘의 10문제 연속 {n}일 올클리어", en: "10 of today's questions cleared {n} days in a row", ja: "今日の10問を{n}日連続でクリア" },
    "lobby.topicGridTitle": { ko: "주제별 바로 입장", en: "Jump into a topic", ja: "トピックへすぐ移動" },
    "lobby.topicCount": { ko: "{n}개 주제", en: "{n} topics", ja: "{n}トピック" },
    "lobby.rewardDone": { ko: "보상 완료", en: "Reward claimed", ja: "報酬受取済み" },
    "lobby.topicAriaCleared": { ko: "{cat} 완주", en: "{cat} cleared", ja: "{cat}クリア" },
    "lobby.topicAriaLeft": { ko: "{cat} {n}장 남음", en: "{cat} · {n} left", ja: "{cat} 残り{n}枚" },
    "lobby.almost": { ko: "거의 다 왔어요 · {cat} {n}장 남음", en: "Almost there · {cat}, {n} left", ja: "あと少し・{cat} 残り{n}枚" },
    "lobby.almostMore": { ko: "외 {n}", en: "+{n} more", ja: "ほか{n}" },
    "lobby.almostAria": { ko: "거의 다 왔어요 · {cat} {n}장 남음 · {cat} 방 바로 입장", en: "Almost there · {cat}, {n} left · jump into the {cat} room", ja: "あと少し・{cat} 残り{n}枚・{cat}の部屋へすぐ移動" },
    "lobby.almostAriaMore": { ko: "거의 다 왔어요 · {cat} {n}장 남음 외 {extra}개 주제 더 · {cat} 방 바로 입장", en: "Almost there · {cat}, {n} left · plus {extra} more topics · jump into the {cat} room", ja: "あと少し・{cat} 残り{n}枚 ほか{extra}トピック・{cat}の部屋へすぐ移動" },
    "lobby.matchSub": { ko: "내 선택 5개로 링크 만들기 · 일치율 카드 공유", en: "Make a link from 5 of my picks · share a match card", ja: "自分の選択5つでリンクを作成・一致率カードをシェア" },
    "lobby.matchAria": { ko: "친구와 가치관 궁합 테스트 · 궁합 테스트 링크 만들기", en: "Values match test with a friend · create a match link", ja: "友達との価値観マッチテスト・マッチテストのリンクを作成" },
    "lobby.localNote": { ko: "로컬 임시 저장 · 이 기기에만 남아요 · 브라우저 데이터를 지우면 사라져요 · 무광고", en: "Saved locally · stays on this device only · gone if you clear browser data · ad-free", ja: "ローカルに一時保存・この端末にのみ保存・ブラウザデータを消すと削除・広告なし" },
    "lobby.serverNote": { ko: "서버에 익명으로 저장돼요 · 코인·보유 아이템은 서버 지갑에도 기록 · 무광고", en: "Saved anonymously to the server · coins and items are also kept in your server wallet · ad-free", ja: "サーバーに匿名で保存・コインと所持アイテムはサーバー財布にも記録・広告なし" },
    "lobby.balTitle": { ko: "밸런스 100", en: "Balance 100", ja: "バランス100" },
    "lobby.balDesc": { ko: "소개팅 · 커플 · 찐친 · 극한 4팩 100문항", en: "4 packs, 100 questions · dating, couples, besties, extreme", ja: "お見合い・カップル・親友・極限の4パック100問" },
    "lobby.balAll": { ko: "전체", en: "All", ja: "すべて" },
    "lobby.balBlind": { ko: "소개팅", en: "Dating", ja: "お見合い" },
    "lobby.balCouple": { ko: "커플", en: "Couples", ja: "カップル" },
    "lobby.balFriends": { ko: "찐친", en: "Besties", ja: "親友" },
    "lobby.balExtreme": { ko: "극한", en: "Extreme", ja: "極限" },
    "lobby.balEnter": { ko: "밸런스 방 들어가기", en: "Enter the Balance room", ja: "バランスの部屋に入る" },
    "lobby.balPass": { ko: "1폰 돌리기", en: "Pass one phone around", ja: "1台で回す" },

    /* me — 칭호·나 상단(서브탭·닉네임·주사위) + 배심원 등급 이름·진행률 aria */
    "me.subSummary": { ko: "요약·칭호", en: "Summary · titles", ja: "サマリー・称号" },
    "me.subMyQ": { ko: "내 질문", en: "My questions", ja: "自分の質問" },
    "me.subAria": { ko: "내 기록 보기", en: "View my record", ja: "自分の記録を見る" },
    "me.anonNick": { ko: "나 (익명)", en: "Me (anonymous)", ja: "私（匿名）" },
    "me.dice": { ko: "주사위", en: "Dice", ja: "サイコロ" },
    "me.diceTitle": { ko: "닉네임 주사위 · 랜덤 닉네임 다시 뽑기", en: "Nickname dice · roll a new random nickname", ja: "ニックネームサイコロ・ランダムなニックネームを引き直す" },
    "me.diceAria": { ko: "닉네임 주사위로 다시 뽑기", en: "Roll the nickname dice again", ja: "ニックネームサイコロで引き直す" },
    "me.colbarAria": { ko: "수집 도감률 {p}%", en: "Collection {p}%", ja: "図鑑コンプ率 {p}%" },
    "me.titleProgAria": { ko: "칭호 해금 진행률 {p}%", en: "Title unlock progress {p}%", ja: "称号解放の進捗 {p}%" },
    "me.tier.bronze": { ko: "브론즈", en: "Bronze", ja: "ブロンズ" },
    "me.tier.silver": { ko: "실버", en: "Silver", ja: "シルバー" },
    "me.tier.gold": { ko: "골드", en: "Gold", ja: "ゴールド" },
    "me.tier.platinum": { ko: "플래티넘", en: "Platinum", ja: "プラチナ" },
    "me.tier.diamond": { ko: "다이아", en: "Diamond", ja: "ダイヤ" },
    "me.juryAria": { ko: "배심원 등급 {tier} · 진행률 {p}%", en: "Jury tier {tier} · {p}% progress", ja: "陪審員ランク {tier}・進捗 {p}%" },
    "me.juryNext": { ko: "{tier}까지 {n}표 남음 · 현재 {v}표", en: "{n} votes to {tier} · {v} votes now", ja: "{tier}まで残り{n}票・現在{v}票" },
    "me.juryTop": { ko: "최고 등급 다이아 달성 · {v}표", en: "Top tier reached: Diamond · {v} votes", ja: "最高ランクのダイヤに到達・{v}票" },

    /* notify — 알림 센터 빈 상태 · 배지 aria */
    "notify.empty": { ko: "아직 알림이 없어요 · 질문을 올리거나 방을 완주하면 여기에 쌓여요", en: "No notifications yet · they'll show up here when you post a question or clear a room", ja: "まだ通知はありません・質問を投稿したり部屋をクリアするとここに貯まります" },
    "notify.ariaUnread": { ko: "알림 센터 · 안 읽은 알림 {n}개", en: "Notifications · {n} unread", ja: "通知センター・未読{n}件" },

    /* post — 작성 폼 개인정보 경고 · 부스트 라벨 2종(200코인 r78.0) */
    "post.privacyWarn": { ko: "전화번호·SNS·계좌 등 개인정보는 쓰지 마세요 · 개인정보가 담긴 글은 숨김될 수 있어요", en: "Don't share personal info like phone numbers, social handles, or bank accounts · posts with personal info may be hidden", ja: "電話番号・SNS・口座などの個人情報は書かないでください・個人情報を含む投稿は非表示になることがあります" },
    "post.boostNote": { ko: "최상단 부스트 (선택 · 200코인 · 이 기기에서 먼저 보여요 · 서버 전체 노출은 준비 중)", en: "Top boost (optional · 200 coins · shown first on this device · server-wide exposure is coming soon)", ja: "最上部ブースト（任意・200コイン・この端末で先に表示・サーバー全体の露出は準備中）" },
    "post.boostSoonNote": { ko: "최상단 부스트 (준비 중 · 서버 연결 중에는 쓸 수 없어요)", en: "Top boost (coming soon · unavailable while connected to the server)", ja: "最上部ブースト（準備中・サーバー接続中は使えません）" },
    "post.quickLabel": { ko: "1초 예시", en: "1-second examples", ja: "1秒サンプル" },
    "post.quickAria": { ko: "1초 예시 칩 · 탭하면 질문 초안 완성", en: "1-second example chips · tap to fill in a draft question", ja: "1秒サンプルチップ・タップで質問の下書きが完成" },
    "post.previewQ": { ko: "내 질문이 이 카드로 피드에 올라가요", en: "Your question will show on this card in the feed", ja: "あなたの質問がこのカードでフィードに載ります" },
    "post.meTag": { ko: "이 카드로 올라가요", en: "Posts as this card", ja: "このカードで投稿されます" },
    "post.previewFoot": { ko: "친구들 피드 · 투표 덱에 이렇게 보여요", en: "This is how it looks in friends' feeds and the vote deck", ja: "友達のフィード・投票デッキではこのように表示されます" },

    /* shop — 꾸미기 탭 상단(카테고리 탭·필터 칩·미리보기 접기·개수 줄). 아이템 이름·선반 이름은 데이터 팩(범위 밖) */
    "shop.tab.sfx": { ko: "타격음", en: "Hit sounds", ja: "ヒット音" },
    "shop.filter.buy": { ko: "살 수 있는 것", en: "Can buy now", ja: "購入できるもの" },
    "shop.filter.buyAria": { ko: "살 수 있는 것만 보기 · 지금 코인으로 구매 가능 {n}종", en: "Show only what I can buy · {n} items you can buy with your coins now", ja: "購入できるものだけ表示・今のコインで購入可能{n}種" },
    "shop.filter.moreAria": { ko: "세부 필터 · 미보유 {unowned}종 · NEW {n}종 · 내 보관함 {vault}종", en: "More filters · not owned {unowned} · NEW {n} · my collection {vault}", ja: "詳細フィルター・未所持{unowned}種・NEW {n}種・マイコレクション{vault}種" },
    "shop.preview": { ko: "실시간 미리보기", en: "Live preview", ja: "リアルタイムプレビュー" },
    "shop.countLine": { ko: "{total}종 · 보유 {owned} · 살 수 있는 것 {buy}", en: "{total} items · owned {owned} · can buy {buy}", ja: "{total}種・所持 {owned}・購入可 {buy}" },
    "shop.expand": { ko: "펼치기", en: "Expand", ja: "開く" },
    "shop.collapse": { ko: "접기", en: "Collapse", ja: "閉じる" },

    /* feed — 피드 상단(오늘의 1줄 논쟁·필터 칩·빠른 투표 aria·더 보기) */
    "feed.debateTag": { ko: "오늘의 1줄 논쟁", en: "Today's one-line debate", ja: "今日のひとこと討論" },
    "feed.debateUntil": { ko: "다음 논쟁까지 {t}", en: "Next debate in {t}", ja: "次の討論まで {t}" },
    "feed.debateNew": { ko: "새 논쟁 도착!", en: "A new debate is here!", ja: "新しい討論が到着！" },
    "feed.chipMine": { ko: "내가 투표한", en: "I voted", ja: "自分が投票済み" },
    "feed.chipClose": { ko: "박빙", en: "Too close", ja: "接戦" },
    "feed.chipClosed": { ko: "마감됨", en: "Closed", ja: "締切済み" },
    "feed.searchAria": { ko: "피드 검색", en: "Search the feed", ja: "フィードを検索" },
    "feed.filterChipsAria": { ko: "피드 필터", en: "Feed filters", ja: "フィードのフィルター" },
    "feed.quickGroup": { ko: "빠른 투표", en: "Quick vote", ja: "クイック投票" },
    "feed.quickAria": { ko: "{label} 바로 투표", en: "Vote {label} now", ja: "{label}にすぐ投票" },
    "feed.quickTitle": { ko: "빠르게 투표 · {label}", en: "Quick vote · {label}", ja: "クイック投票・{label}" },
    "feed.moreBtn": { ko: "더 보기 {n}장", en: "Show {n} more", ja: "さらに{n}枚見る" },
    "feed.moreLeft": { ko: "· {n}장 남음", en: "· {n} left", ja: "・残り{n}枚" },
    "feed.moreAria": { ko: "더보기 · 도장·신고·차단", en: "More · stamp, report, block", ja: "その他・スタンプ・通報・ブロック" },
    "feed.catJump": { ko: "{cat} 방 바로 입장", en: "Jump into the {cat} room", ja: "{cat}の部屋へすぐ移動" },

    /* more — 계정 삭제 오프라인 안내(r78.0) · 앱 내 문서 버전 메타(v1.5) */
    "more.acctHintOffline": { ko: "오프라인 모드예요 · 서버에 연결되면 계정 삭제를 할 수 있어요 · 지금 삭제하려면 2sellia@naver.com 으로 요청해 주세요", en: "You're offline · you can delete your account once connected to the server · to delete now, email 2sellia@naver.com", ja: "オフラインモードです・サーバーに接続するとアカウント削除ができます・今すぐ削除するには 2sellia@naver.com までご連絡ください" },
    "more.acctHintServer": { ko: "서버의 익명 계정과 연결된 데이터까지 한 번에 지워요", en: "Deletes everything linked to your anonymous server account in one go", ja: "サーバーの匿名アカウントに紐づくデータまでまとめて削除します" },
    "more.acctToastOffline": { ko: "오프라인 모드에서는 계정 삭제를 할 수 없어요 · 2sellia@naver.com 으로 삭제를 요청해 주세요", en: "You can't delete your account offline · email 2sellia@naver.com to request deletion", ja: "オフラインモードではアカウントを削除できません・2sellia@naver.com まで削除をご依頼ください" },
    "more.docMeta": { ko: "버전 v1.5 · 시행일 2027-01-09 (공고일 2027-01-02) · 슥틱(SSEUKTIK)", en: "Version v1.5 · effective 2027-01-09 (posted 2027-01-02) · SSEUKTIK", ja: "バージョン v1.5・施行日 2027-01-09（公告日 2027-01-02）・SSEUKTIK" },

    /* r790 — r79.0 UI·신뢰 패치의 새 문구 (예시 샘플 안내 · 나이대 선택 안 함 · 오늘의 미니 버튼 aria) */
    "r790.exampleSampleServer": { ko: "예시 질문 샘플 · 참여 수·%는 예시 값이에요", en: "Example question sample · voter counts and % are sample values", ja: "例の質問サンプル・参加者数と％は例の値です" },
    "r790.ageNone": { ko: "선택 안 함", en: "Not selected", ja: "未選択" },
    "r790.ageNoneToast": { ko: "나이대: 선택 안 함", en: "Age group: not selected", ja: "年代：未選択" },
    "r790.ageNoneResult": { ko: "내 나이: 선택 안 함", en: "My age: not selected", ja: "私の年代：未選択" },
    "r790.ageNoneCanvas": { ko: "나이대 선택 안 함", en: "Age group not selected", ja: "年代未選択" },
    "r790.dailyAriaDone": { ko: "오늘 미션 올클리어 · 눌러서 이어서 투표하기", en: "Today's mission complete · tap to keep voting", ja: "今日のミッション達成・タップして投票を続ける" },
    "r790.dailyAria10": { ko: "오늘의 10문제 {n}/10 · 눌러서 이어서 투표하기", en: "Today's 10 questions {n}/10 · tap to keep voting", ja: "今日の10問 {n}/10・タップして投票を続ける" },
    "r790.dailyAria5": { ko: "오늘의 5문제 {n}/5 · 눌러서 이어서 투표하기", en: "Today's 5 questions {n}/5 · tap to keep voting", ja: "今日の5問 {n}/5・タップして投票を続ける" },

  };

  /* ──────────────────────────────────────────────────────────
   * 2. 섹션 목록 (키 접두어 = 섹션 id)
   * ────────────────────────────────────────────────────────── */
  var SECTIONS = [
    "nav", "room", "topic", "deck", "lobby", "post", "toast", "onboarding",
    "help", "shop", "collection", "settings", "bgm", "terms", "backup",
    "offline", "error", "match", "clear", "comment", "report", "notify",
    "share", "friend", "more", "final", "combo", "closed", "feed",
    "age", "cat", "me",
    "r779", "hdr", "r790"
  ];

  var KEY_LIST = Object.keys(MESSAGES);

  function sectionOf(key) {
    if (typeof key !== "string") return "";
    return key.split(".")[0];
  }

  /* ──────────────────────────────────────────────────────────
   * 3. 공개 API — t(key, lang, vars) · has · keys · normalizeLang · fillTemplate
   * ────────────────────────────────────────────────────────── */
  /** 번역 조회. 미존재 키 → 키 문자열 그대로(크래시 0) · 미지원 언어/빈 값 → ko 폴백. */
  function t(key, lang, vars) {
    if (typeof key !== "string" || !key) return "";
    var entry = MESSAGES[key];
    if (!entry) return key;
    var l = normalizeLang(lang);
    var str = entry[l];
    if (typeof str !== "string" || !str) str = entry[DEFAULT_LANG];
    if (typeof str !== "string" || !str) return key;
    return fillTemplate(str, vars);
  }

  /** 해당 키가 요청 언어(정규화 후)에 비어 있지 않은 문자열로 존재하는지. */
  function has(key, lang) {
    if (typeof key !== "string" || !key) return false;
    var entry = MESSAGES[key];
    if (!entry) return false;
    var str = entry[normalizeLang(lang)];
    return typeof str === "string" && str.length > 0;
  }

  /** 전체 키 목록(복사본). 언어를 주면 정규화만 하고, 3개 언어 키가 100% 대칭이라 목록은 동일하다. */
  function keys(lang) {
    normalizeLang(lang);
    return KEY_LIST.slice();
  }

  var API = {
    VERSION: VERSION,
    DEFAULT_LANG: DEFAULT_LANG,
    LANGS: LANGS.slice(),
    LANG_NAMES: LANG_NAMES,
    SECTIONS: SECTIONS.slice(),
    META: { version: VERSION, keyCount: KEY_LIST.length, langCount: LANGS.length, defaultLang: DEFAULT_LANG },
    MESSAGES: MESSAGES,
    t: t,
    has: has,
    keys: keys,
    sectionOf: sectionOf,
    normalizeLang: normalizeLang,
    fillTemplate: fillTemplate
  };

  return deepFreeze(API);
});
