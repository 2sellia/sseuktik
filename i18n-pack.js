/*!
 * 슥틱(SSEUKTIK) — 글로벌 한·영·일 i18n 사전 팩 (i18n-pack.js) v1.0.0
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

  var VERSION = "1.0.0";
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
    "nav.me": { ko: "칭호·나", en: "Titles & Me", ja: "称号・マイページ" },

    /* ── 2) 방 카드 (전체 핫방 + 나이대 4방 = 5, 각 이름·설명) ── */
    "room.all.name": { ko: "전체 핫방", en: "All Hot", ja: "全体ホット" },
    "room.all.desc": { ko: "지금 제일 뜨거운 질문 모음", en: "The hottest questions right now", ja: "いま一番熱い質問まとめ" },
    "room.age10.name": { ko: "10대 방", en: "Teens", ja: "10代の部屋" },
    "room.age10.desc": { ko: "학교 · 썸 · 야식", en: "School · crushes · late-night snacks", ja: "学校・片思い・夜食" },
    "room.age20.name": { ko: "20대 방", en: "20s", ja: "20代の部屋" },
    "room.age20.desc": { ko: "연애 · 소비 · 자취", en: "Dating · spending · living solo", ja: "恋愛・消費・一人暮らし" },
    "room.age30.name": { ko: "30대 방", en: "30s", ja: "30代の部屋" },
    "room.age30.desc": { ko: "직장 · 결혼 · 현실", en: "Work · marriage · real life", ja: "仕事・結婚・現実" },
    "room.age40.name": { ko: "40대+ 방", en: "40s+", ja: "40代以上の部屋" },
    "room.age40.desc": { ko: "관계 · 가족 · 투자", en: "Relationships · family · investing", ja: "人間関係・家族・投資" },

    /* ── 3) 주제 5개 (이름 + 설명 · 주제 방 이름으로도 사용) ── */
    "topic.spend.name": { ko: "소비", en: "Spending", ja: "消費" },
    "topic.spend.desc": { ko: "가성비 · 지름신 · 지갑", en: "Bargains · impulse buys · wallets", ja: "コスパ・衝動買い・お財布" },
    "topic.love.name": { ko: "카톡/연애", en: "Chat & Love", ja: "トーク・恋愛" },
    "topic.love.desc": { ko: "썸 · 고백 · 밀당", en: "Flirting · confessions · push and pull", ja: "曖昧・告白・駆け引き" },
    "topic.work.name": { ko: "직장", en: "Work", ja: "仕事" },
    "topic.work.desc": { ko: "퇴사 · 상사 · 워라밸", en: "Quitting · bosses · work-life balance", ja: "退職・上司・ワークライフバランス" },
    "topic.people.name": { ko: "인간관계", en: "Relationships", ja: "人間関係" },
    "topic.people.desc": { ko: "친구 · 축의금 · 모임", en: "Friends · wedding money · gatherings", ja: "友達・ご祝儀・集まり" },
    "topic.daily.name": { ko: "일상", en: "Daily Life", ja: "日常" },
    "topic.daily.desc": { ko: "야식 · 루틴 · 취미", en: "Late snacks · routines · hobbies", ja: "夜食・ルーティン・趣味" },

    /* ── 4) 덱 · 스와이프 · 결과 배지 ─────────────────────── */
    "deck.yes": { ko: "YES", en: "YES", ja: "YES" },
    "deck.no": { ko: "NO", en: "NO", ja: "NO" },
    "deck.pass": { ko: "패스", en: "Pass", ja: "パス" },
    "deck.undo": { ko: "되돌리기", en: "Undo", ja: "元に戻す" },
    "deck.comment": { ko: "댓글", en: "Comments", ja: "コメント" },
    "deck.next": { ko: "다음 질문 →", en: "Next question →", ja: "次の質問へ →" },
    "deck.myChoiceYes": { ko: "내 선택: YES", en: "My pick: YES", ja: "私の選択：YES" },
    "deck.myChoiceNo": { ko: "내 선택: NO", en: "My pick: NO", ja: "私の選択：NO" },
    "deck.majorityHit": { ko: "다수파 적중", en: "You picked the majority", ja: "多数派的中" },
    "deck.coinPlus1": { ko: "+1 슥틱코인", en: "+1 SSEUKTIK Coin", ja: "+1 SSEUKTIKコイン" },
    "deck.comboBonus": { ko: "+1 콤보 보너스", en: "+1 combo bonus", ja: "+1コンボボーナス" },
    "deck.swipeHint": { ko: "← → 스와이프로 다음 질문", en: "Swipe ← → for the next question", ja: "← → スワイプで次の質問へ" },
    "deck.liveNote": { ko: "서버 실시간 집계예요 · 24시간 마감 후 최종 결과가 공개돼요", en: "Live server tally · final results open 24 hours after posting", ja: "サーバーでリアルタイム集計中・投稿から24時間後に最終結果が公開されます" },
    "deck.noVotes": { ko: "NO {n}표", en: "NO {n} votes", ja: "NO {n}票" },
    "deck.yesVotes": { ko: "YES {n}표", en: "YES {n} votes", ja: "YES {n}票" },
    "deck.resultStamp": { ko: "결과 도장", en: "Result stamp", ja: "結果スタンプ" },
    "deck.askFriend": { ko: "친구에게 물어보기", en: "Ask a friend", ja: "友達に聞いてみる" },

    /* ── 5) 로비 (진행률 · 보상 · 초대 배너) ──────────────── */
    "lobby.recentViewed": { ko: "최근 본 카드", en: "Recently viewed", ja: "最近見たカード" },
    "lobby.recentViewedSub": { ko: "최대 5장 · 탭 → 결과 도장", en: "Up to 5 · tap for the result stamp", ja: "最大5枚・タップで結果スタンプ" },
    "lobby.daily5": { ko: "오늘의 5문제 완주 +5 코인", en: "Finish today's 5 questions · +5 coins", ja: "今日の5問を完走 +5コイン" },
    "lobby.allClear": { ko: "4방 올클리어 +5 코인 · [올라운더] 칭호 해금", en: "All 4 rooms cleared +5 coins · [All-rounder] title unlocked", ja: "4部屋すべて完走 +5コイン・[オールラウンダー]称号解放" },
    "lobby.catClear": { ko: "전 주제 마스터 +5 코인 · [토픽 마스터] 칭호 해금", en: "All topics mastered +5 coins · [Topic Master] title unlocked", ja: "全トピック制覇 +5コイン・[トピックマスター]称号解放" },
    "lobby.mini3": { ko: "오늘 3장만! +5 코인", en: "Just 3 cards today! +5 coins", ja: "今日は3枚だけ！+5コイン" },
    "lobby.dailyMissionAll": { ko: "오늘 미션 올클리어!", en: "Today's mission complete!", ja: "今日のミッション完走！" },
    "lobby.topicClearTracker": { ko: "주제 완주 {done}/{total}", en: "Topics cleared {done}/{total}", ja: "トピック完走 {done}/{total}" },
    "lobby.cleared": { ko: "완주", en: "Complete", ja: "完走" },
    "lobby.leftCount": { ko: "{n}장 남음", en: "{n} left", ja: "残り{n}枚" },
    "lobby.dailyStreak": { ko: "연속 {n}일", en: "{n}-day streak", ja: "{n}日連続" },
    "lobby.roomProgress": { ko: "{n}장", en: "{n} cards", ja: "{n}枚" },

    /* ── 6) 질문 올리기 시트 ──────────────────────────────── */
    "post.title": { ko: "3초 질문 올리기", en: "Post a question in 3 seconds", ja: "3秒で質問を投稿" },
    "post.qLabel": { ko: "한 줄 질문 · 생각 (최대 90자)", en: "One-line question or thought (up to 90 characters)", ja: "ひとこと質問・考え（最大90文字）" },
    "post.qPlaceholder": { ko: "예) 소개팅 첫 만남에 30만 원짜리 신발 신어도 됨?", en: "e.g. OK to wear 300,000-won shoes on a first blind date?", ja: "例）初デートに30万ウォンの靴を履いてもOK？" },
    "post.subLabel": { ko: "부연 설명 (선택)", en: "Extra context (optional)", ja: "補足説明（任意）" },
    "post.subPlaceholder": { ko: "상황 한 줄 더 적으면 투표율이 올라가요", en: "One more line of context gets you more votes", ja: "状況をもう一行足すと投票率が上がります" },
    "post.noLabel": { ko: "NO 라벨", en: "NO label", ja: "NOラベル" },
    "post.yesLabel": { ko: "YES 라벨", en: "YES label", ja: "YESラベル" },
    "post.catLabel": { ko: "카테고리", en: "Category", ja: "カテゴリ" },
    "post.roomLabel": { ko: "올릴 방 (나이대)", en: "Room to post in (age group)", ja: "投稿する部屋（年代）" },
    "post.allAges": { ko: "전 연령", en: "All ages", ja: "全年齢" },
    "post.boost": { ko: "최상단 부스트 (5코인 · 1순위 노출)", en: "Top boost (5 coins · first in line)", ja: "最上部ブースト（5コイン・最上位に表示）" },
    "post.photoLabel": { ko: "사진 1장 첨부 (선택 · JPG/PNG/WebP/GIF 2MB 이하)", en: "Attach one photo (optional · JPG/PNG/WebP/GIF up to 2MB)", ja: "写真1枚を添付（任意・JPG/PNG/WebP/GIF 2MB以下）" },
    "post.photoCap": { ko: "사진 캡션 (선택 · 최대 40자)", en: "Photo caption (optional · up to 40 characters)", ja: "写真キャプション（任意・最大40文字）" },
    "post.previewLabel": { ko: "올리기 미리보기", en: "Post preview", ja: "投稿プレビュー" },
    "post.submit": { ko: "내 칭호·스킨으로 올리기", en: "Post with my title and skin", ja: "自分の称号・スキンで投稿する" },

    /* ── 7) 버튼 · 토스트 ─────────────────────────────────── */
    "toast.voteUndone": { ko: "투표를 되돌렸어요", en: "Vote undone", ja: "投票を元に戻しました" },
    "toast.undoQuickVote": { ko: "되돌렸어요", en: "Undone", ja: "元に戻しました" },
    "toast.nothingToUndo": { ko: "되돌릴 카드가 없어요", en: "No card to undo", ja: "戻せるカードがありません" },
    "toast.passedBack": { ko: "패스 · 카드를 맨 뒤로 보냈어요", en: "Passed · card moved to the back", ja: "パス・カードを一番後ろに送りました" },
    "toast.noPassed": { ko: "패스한 카드가 없어요", en: "No passed cards", ja: "パスしたカードはありません" },
    "toast.lastCardBack": { ko: "마지막 카드라 맨 뒤로 보낼 수 없어요", en: "This is the last card · it can't go to the back", ja: "最後のカードなので後ろに送れません" },
    "toast.cardRefilled": { ko: "카드 새로 채웠어요", en: "Cards refilled", ja: "カードを入れ替えました" },
    "toast.roomRefilled": { ko: "{room} 카드 다시 채웠어요", en: "Cards refilled for {room}", ja: "{room}のカードを入れ替えました" },
    "toast.movedToRoom": { ko: "{room} 방으로 이동했어요", en: "Moved to {room}", ja: "{room}の部屋に移動しました" },
    "toast.commentPosted": { ko: "댓글을 등록했어요", en: "Comment posted", ja: "コメントを投稿しました" },
    "toast.commentTooFast": { ko: "댓글을 너무 빨리 달았어요 · 조금 뒤에요", en: "You commented too fast · try again in a moment", ja: "コメントが早すぎます・少し待ってから" },
    "toast.posted": { ko: "질문을 올렸어요", en: "Question posted", ja: "質問を投稿しました" },
    "toast.postDone": { ko: "질문 올리기 완료!", en: "Question posted!", ja: "質問の投稿が完了しました！" },
    "toast.writeQuestion": { ko: "질문을 적어 주세요", en: "Please write a question", ja: "質問を入力してください" },
    "toast.questionDeleted": { ko: "질문을 삭제했어요", en: "Question deleted", ja: "質問を削除しました" },
    "toast.coinShort": { ko: "코인이 부족해요", en: "Not enough coins", ja: "コインが足りません" },
    "toast.coinNeed5": { ko: "5 코인이 필요해요", en: "5 coins needed", ja: "5コインが必要です" },
    "toast.coinShortDetail": { ko: "코인이 부족해요 · 필요 {need}", en: "Not enough coins · need {need}", ja: "コインが足りません・必要 {need}" },
    "toast.coinShortNeedHave": { ko: "코인이 부족해요 · 필요 {need} / 보유 {have}", en: "Not enough coins · need {need} / you have {have}", ja: "コインが足りません・必要 {need} / 所持 {have}" },
    "toast.alreadyOwned": { ko: "이미 보유한 아이템이에요", en: "You already own this item", ja: "すでに所持しているアイテムです" },
    "toast.equipped": { ko: "{name} 적용 완료 · 투표 카드에도 바로 반영됐어요", en: "{name} equipped · now showing on your voting cards too", ja: "{name}を適用しました・投票カードにもすぐ反映されました" },
    "toast.equippedTitle": { ko: "[{title}] 장착", en: "[{title}] equipped", ja: "[{title}]を装着" },
    "toast.priceChanged": { ko: "가격 정보가 바뀌었어요 · 잠시 후 다시 시도해 주세요", en: "The price changed · please try again shortly", ja: "価格が変わりました・しばらくしてからもう一度お試しください" },
    "toast.requestLimit": { ko: "요청이 너무 많아요 · 잠시 후 다시 시도해 주세요", en: "Too many requests · please try again shortly", ja: "リクエストが多すぎます・しばらくしてからもう一度お試しください" },
    "toast.linkCopied": { ko: "링크를 복사했어요 · 친구에게 보내 보세요", en: "Link copied · send it to a friend", ja: "リンクをコピーしました・友達に送ってみましょう" },
    "toast.backupCopied": { ko: "백업 코드를 복사했어요 · 메모장에 저장해 두세요", en: "Backup code copied · save it in your notes", ja: "バックアップコードをコピーしました・メモに保存しておきましょう" },
    "toast.restored": { ko: "내 기록을 복원했어요!", en: "Your history has been restored!", ja: "記録を復元しました！" },
    "toast.muted": { ko: "무음 상태예요 · 볼륨을 올려 보세요", en: "You're on mute · try turning the volume up", ja: "消音中です・音量を上げてみてください" },
    "toast.serverBusy": { ko: "서버가 잠시 바빠요 · 나중에 다시 시도해 주세요", en: "The server is busy · please try again later", ja: "サーバーが混み合っています・後でもう一度お試しください" },
    "toast.sessionExpired": { ko: "서버 세션이 만료됐어요 · 다시 연결할게요", en: "Server session expired · reconnecting", ja: "サーバーセッションの有効期限が切れました・再接続します" },
    "toast.banned": { ko: "욕설·비방·개인정보·선거 금지어가 있어요", en: "Banned words found: abuse, personal info, or election content", ja: "暴言・誹謗・個人情報・選挙に関する禁止語が含まれています" },
    "toast.reportReasonFirst": { ko: "신고 사유를 먼저 골라 주세요", en: "Please choose a report reason first", ja: "通報理由を先に選んでください" },
    "toast.alreadyHidden": { ko: "이미 숨김 처리된 글이에요", en: "This post is already hidden", ja: "すでに非表示にした投稿です" },
    "toast.hiddenLocal": { ko: "숨김 처리했어요 · 이 기기에서만", en: "Hidden · on this device only", ja: "非表示にしました・この端末のみ" },
    "toast.blocked": { ko: "차단했어요", en: "Blocked", ja: "ブロックしました" },
    "toast.blockUndone": { ko: "차단을 풀었어요", en: "Block removed", ja: "ブロックを解除しました" },
    "toast.historyNone": { ko: "저장된 기록이 없어요 · 먼저 한 장 넘겨 보세요", en: "No saved history · swipe one card first", ja: "保存された記録がありません・まず1枚スワイプしてみてください" },
    "toast.boostApplied": { ko: "부스트 적용 · 이 기기에서 먼저 보여요", en: "Boost applied · shown first on this device", ja: "ブースト適用・この端末で先に表示されます" },
    "toast.boostAlready": { ko: "이미 부스트 중이에요", en: "Already boosted", ja: "すでにブースト中です" },
    "toast.daily5Done": { ko: "오늘의 5문제 완주 · 보너스 +5 코인", en: "Today's 5 questions complete · bonus +5 coins", ja: "今日の5問を完走・ボーナス +5コイン" },
    "toast.dailyMission": { ko: "오늘 미션 올클리어! · 보너스 +3 코인", en: "Today's mission complete! · bonus +3 coins", ja: "今日のミッション完走！・ボーナス +3コイン" },
    "toast.comboBonus": { ko: "{label} 보너스 +{amount} 코인!", en: "{label} bonus +{amount} coins!", ja: "{label}ボーナス +{amount}コイン！" },

    /* ── 8) 온보딩 (운영정책 동의 게이트 · 첫 글/댓글 전 1회) ── */
    "onboarding.title": { ko: "운영정책 동의", en: "Community policy consent", ja: "運営ポリシーへの同意" },
    "onboarding.lead": { ko: "글·댓글을 처음 쓰기 전에 한 번만 확인해요.", en: "One quick check before you post or comment for the first time.", ja: "投稿やコメントを初めて書く前に、一度だけ確認します。" },
    "onboarding.rule1": { ko: "욕설·비방, 성적·불쾌한 내용, 개인정보, 광고·도배, 선거·정치 글은 금지돼요.", en: "Abuse, sexual or offensive content, personal info, ads and spam, and election or political posts are not allowed.", ja: "暴言・誹謗、性的・不快な内容、個人情報、広告・スパム、選挙・政治の投稿は禁止です。" },
    "onboarding.rule2": { ko: "신고하면 목록에서 바로 숨겨지고, 서버에 올라온 글은 서버로도 접수돼요. 작성자 차단도 할 수 있어요.", en: "Reported posts are hidden right away, and posts on the server are also reported there. You can block the author too.", ja: "通報すると一覧からすぐ非表示になり、サーバー上の投稿はサーバーにも通報されます。投稿者のブロックもできます。" },
    "onboarding.rule3": { ko: "슥틱코인은 무료 적립·앱 안 전용이라 현금 환전·양도·상품권 구매는 안 돼요.", en: "SSEUKTIK Coins are free rewards for in-app use only, and can't be cashed out, transferred, or used for gift cards.", ja: "SSEUKTIKコインは無料で貯まるアプリ内専用のもので、現金化・譲渡・商品券の購入はできません。" },
    "onboarding.rule4": { ko: "이 앱은 만 14세 미만은 이용할 수 없어요.", en: "This app is not available to anyone under 14.", ja: "このアプリは14歳未満の方はご利用いただけません。" },
    "onboarding.fine": { ko: "버튼을 누르면 만 14세 이상이며 운영정책·이용약관·개인정보처리방침에 동의하는 것으로 봐요.", en: "By tapping the button, you confirm you are 14 or older and agree to the Community Policy, Terms of Service, and Privacy Policy.", ja: "ボタンを押すと、14歳以上であり、運営ポリシー・利用規約・プライバシーポリシーに同意したものとみなされます。" },
    "onboarding.agree": { ko: "동의하고 계속", en: "Agree and continue", ja: "同意して続ける" },
    "onboarding.decline": { ko: "동의하지 않음", en: "Don't agree", ja: "同意しない" },
    "onboarding.declineToast": { ko: "동의하지 않으면 글·댓글을 쓸 수 없어요", en: "You can't post or comment without agreeing", ja: "同意しないと投稿やコメントはできません" },

    /* ── 9) 키보드 단축키 도움말 ──────────────────────────── */
    "help.title": { ko: "키보드 단축키", en: "Keyboard shortcuts", ja: "キーボードショートカット" },
    "help.no": { ko: "NO로 넘기기", en: "Swipe NO", ja: "NOでスワイプ" },
    "help.yes": { ko: "YES로 넘기기", en: "Swipe YES", ja: "YESでスワイプ" },
    "help.next": { ko: "다음 질문", en: "Next question", ja: "次の質問" },
    "help.undo": { ko: "되돌리기", en: "Undo", ja: "元に戻す" },
    "help.pass": { ko: "패스 (맨 뒤로)", en: "Pass (move to back)", ja: "パス（一番後ろへ）" },
    "help.close": { ko: "닫기", en: "Close", ja: "閉じる" },
    "help.note": { ko: "PC·태블릿 키보드에서 바로 스와이프 · ? 로 열고 닫기", en: "Swipe straight from a PC or tablet keyboard · press ? to open and close", ja: "PC・タブレットのキーボードですぐスワイプ・? で開閉" },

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
    "shop.achOnly": { ko: "업적 전용", en: "Achievement reward", ja: "実績限定" },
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
    "settings.copyCode": { ko: "백업 코드 복사", en: "Copy backup code", ja: "バックアップコードをコピー" },
    "settings.restoreCode": { ko: "코드로 복원", en: "Restore from code", ja: "コードで復元" },
    "settings.policy": { ko: "약관 · 정책", en: "Terms and policies", ja: "規約・ポリシー" },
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
    "error.timeUp": { ko: "방금 24시간이 끝났어요 · 마감 결과는 피드에서", en: "The 24 hours just ended · see the final result in the feed", ja: "ちょうど24時間が過ぎました・締め切り結果はフィードで" },
    "error.noStampLive": { ko: "진행 중엔 도장을 만들 수 없어요 · 마감 후 공개", en: "You can't make a stamp while it's live · it opens after closing", ja: "進行中はスタンプを作れません・締め切り後に公開" },
    "error.audioFallback": { ko: "외부 음원을 불러오지 못했어요 · 웹 링크에서 들을 수 있어요", en: "Couldn't load the audio · you can listen via the web link", ja: "外部音源を読み込めませんでした・ウェブリンクで聴けます" },

    /* ── 13) 궁합 테스트 (?match= · 등급 멘트 5단계) ───────── */
    "match.title": { ko: "친구와 가치관 궁합 테스트", en: "Values match test with a friend", ja: "友達と価値観マッチテスト" },
    "match.lead": { ko: "내가 최근에 고른 선택 5개로 링크를 만들면, 친구가 같은 5개를 찍고 일치율 카드로 돌려줘요", en: "Make a link from 5 choices I made recently, and my friend answers the same 5 and sends back a match card", ja: "最近選んだ5つの選択でリンクを作ると、友達が同じ5つに答えて一致率カードを送り返してくれます" },
    "match.createLink": { ko: "궁합 테스트 링크 만들기", en: "Create a match test link", ja: "価値観マッチのリンクを作る" },
    "match.createHint": { ko: "내 선택 5개로 링크 만들기 · 일치율 카드 공유", en: "Make a link from 5 of my picks · share a match card", ja: "自分の選択5つでリンク作成・一致率カードを共有" },
    "match.createProgress": { ko: "궁합 테스트 링크 만들기 ({n}/5)", en: "Create match test link ({n}/5)", ja: "価値観マッチのリンクを作る（{n}/5）" },
    "match.linkReady": { ko: "궁합 테스트 링크를 만들었어요!", en: "Your match test link is ready!", ja: "価値観マッチのリンクを作成しました！" },
    "match.linkBad": { ko: "궁합 링크가 올바르지 않아요 · 새 링크를 만들어 보내 주세요", en: "This match link isn't valid · create and send a new one", ja: "マッチリンクが正しくありません・新しいリンクを作って送ってください" },
    "match.linkFirst": { ko: "먼저 궁합 테스트 링크를 만들어 주세요", en: "Create a match test link first", ja: "まず価値観マッチのリンクを作ってください" },
    "match.resultKicker": { ko: "우리 궁합 결과", en: "Our match result", ja: "ふたりの相性結果" },
    "match.sameCount": { ko: "5개 질문 중 {same}개 일치", en: "{same} of 5 questions match", ja: "5問中 {same}問が一致" },
    "match.same": { ko: "일치", en: "Match", ja: "一致" },
    "match.diff": { ko: "불일치", en: "Different", ja: "不一致" },
    "match.meSide": { ko: "나", en: "Me", ja: "私" },
    "match.friendSide": { ko: "친구", en: "Friend", ja: "友達" },
    "match.savePng": { ko: "결과 카드 이미지 저장 (PNG)", en: "Save result card image (PNG)", ja: "結果カード画像を保存（PNG）" },
    "match.remake": { ko: "나도 새 궁합 링크 만들기", en: "Make my own match link too", ja: "自分も新しくマッチリンクを作る" },
    "match.note": { ko: "친구에게 결과 카드를 보내고, 너도 링크를 만들어 친구 궁합을 물어보세요", en: "Send the result card to your friend, and make your own link to ask about your match", ja: "友達に結果カードを送って、自分もリンクを作って相性を聞いてみましょう" },
    "match.pngNote": { ko: "1080×1350 세로형 결과 카드예요 · 저장이 안 되면 이미지를 길게 눌러 저장해 주세요", en: "A 1080×1350 vertical result card · if saving fails, press and hold the image to save it", ja: "1080×1350の縦長結果カードです・保存できない場合は画像を長押しして保存してください" },
    "match.grade.soul.title": { ko: "완벽한 소울메이트", en: "Perfect soulmates", ja: "完璧なソウルメイト" },
    "match.grade.soul.line": { ko: "5개 질문 전부 똑같이! 말 안 해도 통하는 사이예요", en: "All 5 answers match! You get each other without a word", ja: "5問すべて同じ！言葉にしなくても通じ合える仲です" },
    "match.grade.telepathy.title": { ko: "텔레파시 통하는 사이", en: "Telepathic duo", ja: "以心伝心の仲" },
    "match.grade.telepathy.line": { ko: "거의 다 비슷해요! 웬만한 취향은 통하는 사이예요", en: "Almost identical! You agree on most things that matter", ja: "ほぼ同じ！たいていの好みは通じ合えます" },
    "match.grade.buddy.title": { ko: "적당히 잘 맞는 단짝", en: "Well-matched buddies", ja: "ほどよく合う相棒" },
    "match.grade.buddy.line": { ko: "큰 방향은 같아요! 가끔 갈리는 지점이 대화거리가 돼요", en: "You're heading the same way! Where you differ makes for good conversation", ja: "大きな方向は同じ！たまに分かれるところが会話のネタになります" },
    "match.grade.opposite.title": { ko: "매력적인 정반대 케미", en: "Attractively opposite chemistry", ja: "魅力的な正反対のケミ" },
    "match.grade.opposite.line": { ko: "서로 달라서 더 재밌는 사이예요! 서로 이유를 물어보세요", en: "You're more fun because you're different! Ask each other why", ja: "違うからこそ面白い仲！お互いに理由を聞いてみましょう" },
    "match.grade.parallel.title": { ko: "달라도 너무 다른 평행우주", en: "Parallel universes far apart", ja: "違いすぎる平行世界" },
    "match.grade.parallel.line": { ko: "정반대의 취향! 친구에게 내 선택 이유를 하나만 물어봐요", en: "Total opposites! Ask your friend just one reason for their pick", ja: "正反対の好み！友達に自分の選択の理由をひとつ聞いてみましょう" },

    /* ── 14) 방 완주 카드 ─────────────────────────────────── */
    "clear.title": { ko: "{room} 완주", en: "{room} complete", ja: "{room} 完走" },
    "clear.sub": { ko: "{n}장을 모두 넘겼어요", en: "You swiped all {n} cards", ja: "{n}枚すべてスワイプしました" },
    "clear.totalVotes": { ko: "총 투표 수", en: "Total votes", ja: "総投票数" },
    "clear.majorityHit": { ko: "다수파 적중률", en: "Majority hit rate", ja: "多数派的中率" },
    "clear.bestCombo": { ko: "최고 콤보", en: "Best combo", ja: "最高コンボ" },
    "clear.nextRoom": { ko: "다음 추천 방: {room}", en: "Next up: {room}", ja: "次におすすめの部屋：{room}" },
    "clear.askFriend": { ko: "친구 궁합", en: "Friend match", ja: "友達と相性診断" },
    "clear.postQuestion": { ko: "질문 올리기", en: "Post a question", ja: "質問を投稿する" },
    "clear.otherRoom": { ko: "다른 방 가기", en: "Go to another room", ja: "別の部屋へ" },
    "clear.replay": { ko: "이 방만 다시 보기", en: "Replay this room only", ja: "この部屋だけもう一度" },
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
    "share.copyText": { ko: "문구 복사", en: "Copy text", ja: "文言をコピー" },
    "share.saveImage": { ko: "이미지 저장", en: "Save image", ja: "画像を保存" },
    "friend.title": { ko: "친구에게 물어보기", en: "Ask a friend", ja: "友達に聞いてみる" },
    "friend.note": { ko: "친구가 이 링크를 열면 질문 1장이 떠요 · 질문과 내 선택이 링크에 담겨 왕복해요", en: "When your friend opens this link, one question appears · the question and my pick travel in the link", ja: "友達がこのリンクを開くと質問が1枚表示されます・質問と自分の選択がリンクに込められて往復します" },
    "friend.copyLink": { ko: "링크 복사하기", en: "Copy link", ja: "リンクをコピー" },
    "friend.flNext": { ko: "모달 닫고 다음 질문 →", en: "Close and go to the next question →", ja: "閉じて次の質問へ →" },
    "more.title": { ko: "더보기", en: "More", ja: "その他" },
    "final.title": { ko: "마감 결과", en: "Final results", ja: "締め切り結果" },
    "final.closedTag": { ko: "내 질문 마감", en: "My question closed", ja: "質問の締め切り" },
    "final.seeResult": { ko: "결과 보기", en: "See results", ja: "結果を見る" },
    "combo.title": { ko: "콤보 보너스 안내", en: "Combo bonus guide", ja: "コンボボーナス案内" },
    "closed.end": { ko: "24시간이 지나 질문이 마감됐어요 · 피드에서 마감 결과를 확인하세요", en: "24 hours have passed and your question closed · check the final result in the feed", ja: "24時間が過ぎて質問が締め切られました・締め切り結果はフィードで確認してください" },

    /* ── 16) 피드 ─────────────────────────────────────────── */
    "feed.searchPlaceholder": { ko: "질문 · 작성자 · 제목 검색", en: "Search questions, authors, titles", ja: "質問・投稿者・タイトルを検索" },
    "feed.unvotedOnly": { ko: "미투표만 보기", en: "Unvoted only", ja: "未投票のみ" }
  };

  /* ──────────────────────────────────────────────────────────
   * 2. 섹션 목록 (키 접두어 = 섹션 id)
   * ────────────────────────────────────────────────────────── */
  var SECTIONS = [
    "nav", "room", "topic", "deck", "lobby", "post", "toast", "onboarding",
    "help", "shop", "collection", "settings", "bgm", "terms", "backup",
    "offline", "error", "match", "clear", "comment", "report", "notify",
    "share", "friend", "more", "final", "combo", "closed", "feed"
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
