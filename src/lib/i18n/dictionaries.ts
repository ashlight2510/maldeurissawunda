export type UiLocale = 'ko' | 'en'

export const UI_LOCALES: UiLocale[] = ['ko', 'en']

export type Dict = {
  brand: string
  brandKo: string
  brandEn: string
  tagline: string
  taglineHero: string
  setupLabel: string
  setupScroll: string
  settingsTitle: string
  settingsHint: string
  settingsDone: string
  moreModes: string
  accentFallback: string
  lang: string
  premium: string
  removeAds: string
  playerName: string
  aiDifficulty: string
  casual: string
  duelist: string
  warlord: string
  rankedMatch: string
  vsAi: string
  localTwo: string
  friendRoom: string
  roomTitle: string
  roomBody: string
  roomHost: string
  roomJoinLabel: string
  roomJoin: string
  roomWaiting: string
  roomCode: string
  roomShare: string
  roomShareText: string
  roomCopy: string
  roomCopied: string
  roomCopyFail: string
  roomHint: string
  roomBadCode: string
  roomLobby: string
  roomLobbyEmpty: string
  roomLobbyOffline: string
  roomLobbyRefresh: string
  roomJoinNow: string
  roomWaitingYou: string
  matching: string
  skinTheme: string
  skinOn: string
  skinChange: string
  skinPickHint: string
  lobby: string
  chat: string
  rematch: string
  yourTurn: string
  oppTurn: string
  whiteTurn: string
  blackTurn: string
  aiThinking: string
  check: string
  checkWhite: string
  checkBlack: string
  mateWhite: string
  mateBlack: string
  draw: string
  ranked: string
  local: string
  arenaScore: string
  arenaScoreLine: string
  randomMatch: string
  searching: string
  searchingSupabase: string
  waitingQueue: string
  linkingNearby: string
  cancel: string
  matchHint: string
  matchHintSupabase: string
  matchHintLocal: string
  youAre: string
  white: string
  black: string
  rankedIntro: string
  premiumTitle: string
  premiumHeadline: string
  premiumBody: string
  premiumBullet1: string
  premiumBullet2: string
  premiumBullet3: string
  premiumOwned: string
  premiumBuy: string
  premiumBuyCheckout: string
  premiumBodyCheckout: string
  premiumBusy: string
  clipShare: string
  clipSave: string
  clipSkip: string
  clipWorking: string
  clipShared: string
  clipSaved: string
  clipFail: string
  close: string
  ageTitle: string
  ageHeadline: string
  ageBody: string
  ageConfirm: string
  ageCancel: string
  arenaChat: string
  stageChat: string
  slimeChat: string
  piece: string
  rival: string
  send: string
  chatPlaceholder: string
  adSample: string
  removeAdsShort: string
  combatApproach: string
  combatBattleChess: string
  softAdult: string
  tauntWelcome: string
  onlineReady: string
  offlinePractice: string
  googleSignIn: string
  googleSignOut: string
  googleSignedIn: string
  googleNeedRedirect: string
  googleNeedRedirectDetail: string
  googleCopyCallback: string
  googleCopied: string
  googleExchangeFailed: string
  googleExchangeFailedDetail: string
  googleBusy: string
  boardBigger: string
  boardSmaller: string
  rankingTitle: string
  rankingHint: string
  rankingOpen: string
  rankingYou: string
  rankingYouBadge: string
  rankingYourRank: string
  rankingUnranked: string
  rankingGames: string
  rankingLoading: string
  rankingLocalHint: string
  rankingEmptyHint: string
  shareApp: string
  shareAppText: string
  shareAppCopied: string
  shareAppFail: string
  practiceOpponent: string
  historyTitle: string
  historyEmpty: string
  historyWin: string
  historyLoss: string
  historyDraw: string
  resumeMatch: string
  gameOverTitle: string
  gameOverWin: string
  gameOverLoss: string
  gameOverDraw: string
  shareResult: string
  cardMoves: string
  cardInvite: string
  shareResultWin: string
  shareResultLoss: string
  shareResultDraw: string
  streakLabel: string
  offlineBanner: string
  privacy: string
  installHint: string
  installAction: string
  recentRooms: string
  recentRoomsEmpty: string
  lastResult: string
  dailyDuel: string
  dailyDuelDone: string
  dailyDuelHint: string
  rivalsTitle: string
  rivalsEmpty: string
  replayMoves: string
  replayTitle: string
  replayEmpty: string
  replayPlay: string
  replayPause: string
  replayPrev: string
  replayNext: string
  replayStart: string
  replayEnd: string
  replayOpen: string
  nearbyTitle: string
  nearbyHeadline: string
  nearbyBody: string
  nearbyHint: string
  nearbyYourCode: string
  nearbyHost: string
  nearbyJoinLabel: string
  nearbyJoin: string
  nearbyHosting: string
  nearbyJoining: string
  nearbyConnected: string
  nearbyNeedOnline: string
  nearbyFail: string
  nearbyPeerLeft: string
  nearbyOpen: string
  nearbyShare: string
  nearbyShareCopied: string
  nearbyQrHint: string
}

export const DICT: Record<UiLocale, Dict> = {
  ko: {
    brand: '말들이싸운다',
    brandKo: '말들이싸운다',
    brandEn: 'Pieces Fight',
    tagline: '잡으면 한판 쇼 · {skin}',
    taglineHero: '잡으면 한판 쇼가 난다.',
    setupLabel: '준비',
    setupScroll: '테마·이름 설정',
    settingsTitle: '설정',
    settingsHint: '테마·이름·AI 세기를 바꾼 뒤 완료를 누르면 닫힙니다.',
    settingsDone: '완료',
    moreModes: '다른 방식',
    accentFallback: '아레나',
    lang: '언어',
    premium: '프리미엄',
    removeAds: '광고 끄기',
    playerName: '이름',
    aiDifficulty: 'AI 세기',
    casual: '약함',
    duelist: '보통',
    warlord: '강함',
    rankedMatch: '랜덤 대국',
    vsAi: 'AI와 두기',
    localTwo: '한 기기에서 둘이',
    friendRoom: '링크로 친구와',
    roomTitle: '친구 방',
    roomBody: '방 코드나 링크를 보내면 다른 폰·브라우저에서 바로 들어올 수 있어요.',
    roomHost: '방 만들기',
    roomJoinLabel: '방 코드',
    roomJoin: '입장',
    roomWaiting: '친구 기다리는 중',
    roomCode: '방 코드',
    roomShare: '링크 보내기',
    roomShareText: '말들이싸운다 한 판 하자. 방 코드 {code}',
    roomCopy: '코드 복사',
    roomCopied: '복사됨',
    roomCopyFail: '클립보드에 넣지 못했어요. 코드를 직접 보내 주세요.',
    roomHint: '상대가 같은 링크를 열면 바로 붙습니다.',
    roomBadCode: '방 코드는 영문·숫자 4~6자예요.',
    roomLobby: '열린 방',
    roomLobbyEmpty: '지금 열린 방이 없어요. 방을 만들어 보세요.',
    roomLobbyOffline: '온라인 연결 후 방 목록이 열려요. 코드로도 입장할 수 있어요.',
    roomLobbyRefresh: '새로고침',
    roomJoinNow: '입장',
    roomWaitingYou: '상대 기다리는 중 · 목록에도 올라가요',
    matching: '매칭',
    skinTheme: '테마',
    skinOn: '선택됨',
    skinChange: '바꾸기',
    skinPickHint: '탭하면 바로 바뀝니다',
    lobby: '나가기',
    chat: '채팅',
    rematch: '한 판 더',
    yourTurn: '{name} 차례',
    oppTurn: '{name} 차례',
    whiteTurn: '백 차례',
    blackTurn: '흑 차례',
    aiThinking: 'AI가 수 고르는 중…',
    check: '체크!',
    checkWhite: '백 체크!',
    checkBlack: '흑 체크!',
    mateWhite: '흑 승 — 체크메이트',
    mateBlack: '백 승 — 체크메이트',
    draw: '무승부',
    ranked: '랭크',
    local: '로컬',
    arenaScore: '아레나 점수',
    arenaScoreLine: '점수 {before} → {after} ({delta})',
    randomMatch: '랜덤 대국',
    searching: '상대 찾는 중',
    searchingSupabase: '온라인 대기열 접속 중',
    waitingQueue: '대기 중',
    linkingNearby: '연습 상대와 시작합니다',
    cancel: '취소',
    matchHint: '{elapsed}초 · 두 명이면 바로 시작',
    matchHintSupabase: '{elapsed}초 · 온라인 매칭',
    matchHintLocal: '{elapsed}초 · 잠시 뒤 연습 상대와 시작할 수 있어요',
    youAre: '당신: {color}',
    white: '백',
    black: '흑',
    rankedIntro: 'vs {name} ({rating}) · 당신 {color}',
    premiumTitle: '프리미엄',
    premiumHeadline: '광고 끄기',
    premiumBody: '지금은 기기 안에서만 적용되는 샘플 구매예요. 스토어 결제는 나중에 붙입니다. 웹 광고는 AdSense 자동 광고로 뜹니다.',
    premiumBullet1: '자동 광고 숨김(프리미엄)',
    premiumBullet2: '그 외 기능은 그대로',
    premiumBullet3: '',
    premiumOwned: '광고가 꺼져 있어요.',
    premiumBuy: '샘플로 광고 끄기 · ₩4,900',
    premiumBuyCheckout: '결제하고 광고 끄기 · ₩4,900',
    premiumBodyCheckout:
      '결제 페이지로 이동합니다. 끝나면 이 사이트로 돌아와 광고가 꺼집니다. 웹 광고는 AdSense 자동 광고예요.',
    premiumBusy: '처리 중…',
    clipShare: '클립 공유',
    clipSave: '저장',
    clipSkip: '건너뛰기',
    clipWorking: '클립 만드는 중…',
    clipShared: '공유했어요.',
    clipSaved: '저장했어요.',
    clipFail: '클립을 만들지 못했어요.',
    close: '닫기',
    ageTitle: '나이 확인',
    ageHeadline: '19세 이상만',
    ageBody: '벨벳 테마는 야한 전투 연출과 성인 대사가 있어요. 미성년자는 쓸 수 없습니다.',
    ageConfirm: '만 19세 이상입니다',
    ageCancel: '다른 테마 고르기',
    arenaChat: '채팅',
    stageChat: '채팅',
    slimeChat: '채팅',
    piece: '말',
    rival: '상대',
    send: '보내기',
    chatPlaceholder: '도발 한 줄…',
    adSample: '광고',
    removeAdsShort: '광고 끄기',
    combatApproach: '붙었다!',
    combatBattleChess: '한판 붙는다',
    softAdult: '19+ 연출',
    tauntWelcome: '도발 OK',
    onlineReady: '온라인 매칭 연결됨',
    offlinePractice: '연습 모드 · 온라인은 설정 후',
    googleSignIn: 'Google로 로그인',
    googleSignOut: '로그아웃',
    googleSignedIn: 'Google 로그인됨',
    googleNeedRedirect:
      '이미 로그인해서가 아님 · Google Error 400: redirect_uri_mismatch',
    googleNeedRedirectDetail:
      'GCP → AhaPop Web OAuth Authorized redirect URIs에 아래 콜백을 추가하세요 (기존 URI는 지우지 마세요).',
    googleCopyCallback: '콜백 URI 복사',
    googleCopied: '복사됨',
    googleExchangeFailed:
      'Google 로그인은 됐는데 Client Secret이 체스 Auth와 안 맞음',
    googleExchangeFailedDetail:
      'GCP → AhaPop Web → Client secret 복사 → Supabase(maldeurissawunda) → Authentication → Sign in / Providers → Google → Client Secret에 붙여넣고 Save.',
    googleBusy: '로그인 중…',
    boardBigger: '판 키우기',
    boardSmaller: '판 줄이기',
    rankingTitle: '아레나 랭킹',
    rankingHint: 'Arena Score 상위 플레이어',
    rankingOpen: '랭킹',
    rankingYou: '내 점수',
    rankingYouBadge: '나',
    rankingYourRank: '{rank}위',
    rankingUnranked: '순위 밖',
    rankingGames: '{n}판',
    rankingLoading: '불러오는 중…',
    rankingLocalHint: '오프라인 · 내 점수만 표시 중. 온라인 연결 후 전체 랭킹이 열려요.',
    rankingEmptyHint: '아직 랭킹 데이터가 없어요. 랜덤 대국을 치면 올라갑니다.',
    shareApp: '공유하기',
    shareAppText: '말들이싸운다 — 잡으면 한판 쇼가 나는 체스',
    shareAppCopied: '링크 복사됨',
    shareAppFail: '공유에 실패했어요',
    practiceOpponent: '연습 상대와 두기',
    historyTitle: '최근 전적',
    historyEmpty: '아직 기록이 없어요.',
    historyWin: '승',
    historyLoss: '패',
    historyDraw: '무',
    resumeMatch: '진행 중이던 대국으로 복귀',
    gameOverTitle: '대국 끝',
    gameOverWin: '승리!',
    gameOverLoss: '패배',
    gameOverDraw: '무승부',
    shareResult: '결과 자랑하기',
    cardMoves: '{n}수 만에 끝',
    cardInvite: '한 판 붙자!',
    shareResultWin: '말들이싸운다에서 이겼어요! chess.funnyfunny.cloud',
    shareResultLoss: '말들이싸운다에서 한 판 했어요. chess.funnyfunny.cloud',
    shareResultDraw: '말들이싸운다에서 무승부! chess.funnyfunny.cloud',
    streakLabel: '{n}일 연속',
    offlineBanner: '오프라인이에요. AI·로컬은 되고, 온라인 매칭은 잠시 쉬어요.',
    privacy: '개인정보',
    installHint: '홈 화면에 두면 앱처럼 바로 열 수 있어요.',
    installAction: '설치',
    recentRooms: '최근 방',
    recentRoomsEmpty: '아직 들어간 방이 없어요.',
    lastResult: '최근',
    dailyDuel: '오늘의 한판',
    dailyDuelDone: '오늘 완료',
    dailyDuelHint: '매일 바뀌는 중반 포지션 · AI',
    rivalsTitle: '최근 상대',
    rivalsEmpty: '아직 만난 상대가 없어요.',
    replayMoves: '수순',
    replayTitle: '대국 다시보기',
    replayEmpty: '이 대국은 수순이 없어요.',
    replayPlay: '재생',
    replayPause: '일시정지',
    replayPrev: '이전 수',
    replayNext: '다음 수',
    replayStart: '처음',
    replayEnd: '끝',
    replayOpen: '다시보기',
    nearbyTitle: '옆자리 대전',
    nearbyHeadline: '근처에서 바로 두기',
    nearbyBody: '같은 Wi‑Fi·인터넷에서 코드로 붙습니다. 블루투스 칩 없이 WebRTC로 수를 주고받아요.',
    nearbyHint: '방을 열거나 코드를 입력하세요.',
    nearbyYourCode: '내 코드',
    nearbyHost: '이 코드로 대기',
    nearbyJoinLabel: '상대 코드',
    nearbyJoin: '코드로 참가',
    nearbyHosting: '상대 기다리는 중…',
    nearbyJoining: '연결 중…',
    nearbyConnected: '연결됨!',
    nearbyNeedOnline: '옆자리 대전은 온라인(Supabase) 신호가 필요해요.',
    nearbyFail: '연결에 실패했어요.',
    nearbyPeerLeft: '상대가 나갔습니다.',
    nearbyOpen: '옆자리 대전',
    nearbyShare: '초대 공유',
    nearbyShareCopied: '초대 링크를 복사했어요',
    nearbyQrHint: '상대가 QR을 찍거나 링크로 들어오면 됩니다',
  },
  en: {
    brand: 'Pieces Fight',
    brandKo: '말들이싸운다',
    brandEn: 'Pieces Fight',
    tagline: 'Capture. Cue the show · {skin}',
    taglineHero: 'Capture—and the show kicks off.',
    setupLabel: 'Setup',
    setupScroll: 'Theme & name',
    settingsTitle: 'Settings',
    settingsHint: 'Change theme, name, and AI strength — then tap Done to close.',
    settingsDone: 'Done',
    moreModes: 'More ways to play',
    accentFallback: 'Arena',
    lang: 'Language',
    premium: 'Premium',
    removeAds: 'Hide ads',
    playerName: 'Name',
    aiDifficulty: 'AI strength',
    casual: 'Easy',
    duelist: 'Normal',
    warlord: 'Hard',
    rankedMatch: 'Random match',
    vsAi: 'Play vs AI',
    localTwo: 'Two on this device',
    friendRoom: 'Friend via link',
    roomTitle: 'Friend room',
    roomBody: 'Send a room code or link. The other person can join from another phone or browser.',
    roomHost: 'Create room',
    roomJoinLabel: 'Room code',
    roomJoin: 'Join',
    roomWaiting: 'Waiting for friend',
    roomCode: 'Room code',
    roomShare: 'Share link',
    roomShareText: 'Play Pieces Fight with me. Room {code}',
    roomCopy: 'Copy code',
    roomCopied: 'Copied',
    roomCopyFail: 'Could not copy. Send the code yourself.',
    roomHint: 'Starts when your friend opens the same link.',
    roomBadCode: 'Use 4–6 letters or numbers.',
    roomLobby: 'Open rooms',
    roomLobbyEmpty: 'No open rooms right now. Create one.',
    roomLobbyOffline: 'Room list needs online. You can still join with a code.',
    roomLobbyRefresh: 'Refresh',
    roomJoinNow: 'Join',
    roomWaitingYou: 'Waiting for a guest · also listed in the lobby',
    matching: 'Matchmaking',
    skinTheme: 'Theme',
    skinOn: 'Selected',
    skinChange: 'Change',
    skinPickHint: 'Tap a theme to apply it',
    lobby: 'Leave',
    chat: 'Chat',
    rematch: 'Play again',
    yourTurn: "{name}'s turn",
    oppTurn: "{name}'s turn",
    whiteTurn: 'White to move',
    blackTurn: 'Black to move',
    aiThinking: 'AI is choosing…',
    check: 'Check!',
    checkWhite: 'White in check!',
    checkBlack: 'Black in check!',
    mateWhite: 'Black wins — checkmate',
    mateBlack: 'White wins — checkmate',
    draw: 'Draw',
    ranked: 'Ranked',
    local: 'Local',
    arenaScore: 'Arena score',
    arenaScoreLine: 'Score {before} → {after} ({delta})',
    randomMatch: 'Random match',
    searching: 'Looking for a player',
    searchingSupabase: 'Joining online queue',
    waitingQueue: 'In queue',
    linkingNearby: 'Starting a practice game',
    cancel: 'Cancel',
    matchHint: '{elapsed}s · starts when two players meet',
    matchHintSupabase: '{elapsed}s · online matchmaking',
    matchHintLocal: '{elapsed}s · may start a practice game if no one joins',
    youAre: 'You are {color}',
    white: 'White',
    black: 'Black',
    rankedIntro: 'vs {name} ({rating}) · you are {color}',
    premiumTitle: 'Premium',
    premiumHeadline: 'Hide ads',
    premiumBody: 'Local sample purchase for now. Store billing comes later. Web ads use AdSense auto ads.',
    premiumBullet1: 'Hides auto ads (premium)',
    premiumBullet2: 'Everything else stays the same',
    premiumBullet3: '',
    premiumOwned: 'Ads are off.',
    premiumBuy: 'Sample — hide ads · $4.99',
    premiumBuyCheckout: 'Checkout — hide ads · $4.99',
    premiumBodyCheckout:
      'Opens the payment page. After success you return here and ads stay off. Web ads use AdSense auto ads.',
    premiumBusy: 'Working…',
    clipShare: 'Share clip',
    clipSave: 'Save',
    clipSkip: 'Skip',
    clipWorking: 'Making clip…',
    clipShared: 'Shared.',
    clipSaved: 'Saved.',
    clipFail: 'Could not make a clip.',
    close: 'Close',
    ageTitle: 'Age check',
    ageHeadline: '19+ only',
    ageBody: 'Velvet has spicy combat scenes and adult lines. Not for minors.',
    ageConfirm: 'I am 19 or older',
    ageCancel: 'Pick another theme',
    arenaChat: 'Chat',
    stageChat: 'Chat',
    slimeChat: 'Chat',
    piece: 'Piece',
    rival: 'Rival',
    send: 'Send',
    chatPlaceholder: 'Trash talk…',
    adSample: 'Ad',
    removeAdsShort: 'Hide ads',
    combatApproach: 'Fight!',
    combatBattleChess: 'They clash',
    softAdult: '19+ scene',
    tauntWelcome: 'Trash talk OK',
    onlineReady: 'Online matchmaking ready',
    offlinePractice: 'Practice mode · add Supabase for online',
    googleSignIn: 'Continue with Google',
    googleSignOut: 'Sign out',
    googleSignedIn: 'Signed in with Google',
    googleNeedRedirect:
      'Not “already signed in” — Google Error 400: redirect_uri_mismatch',
    googleNeedRedirectDetail:
      'In GCP → AhaPop Web OAuth, add this Authorized redirect URI (keep existing ones):',
    googleCopyCallback: 'Copy callback URI',
    googleCopied: 'Copied',
    googleExchangeFailed:
      'Google sign-in reached Google, but the Client Secret on chess Auth is wrong',
    googleExchangeFailedDetail:
      'GCP → AhaPop Web → copy Client secret → Supabase (maldeurissawunda) → Authentication → Sign in / Providers → Google → paste Client Secret → Save.',
    googleBusy: 'Signing in…',
    boardBigger: 'Larger board',
    boardSmaller: 'Smaller board',
    rankingTitle: 'Arena ranking',
    rankingHint: 'Top Arena Score players',
    rankingOpen: 'Ranking',
    rankingYou: 'Your score',
    rankingYouBadge: 'you',
    rankingYourRank: '#{rank}',
    rankingUnranked: 'Unranked',
    rankingGames: '{n} games',
    rankingLoading: 'Loading…',
    rankingLocalHint: 'Offline — showing only you. Connect online for the full board.',
    rankingEmptyHint: 'No ranked games yet. Play a random match to climb.',
    shareApp: 'Share',
    shareAppText: 'Pieces Fight — chess where every capture starts a show',
    shareAppCopied: 'Link copied',
    shareAppFail: 'Could not share',
    practiceOpponent: 'Play a practice opponent',
    historyTitle: 'Recent results',
    historyEmpty: 'No games recorded yet.',
    historyWin: 'W',
    historyLoss: 'L',
    historyDraw: 'D',
    resumeMatch: 'Resume your active match',
    gameOverTitle: 'Game over',
    gameOverWin: 'You win!',
    gameOverLoss: 'Defeat',
    gameOverDraw: 'Draw',
    shareResult: 'Share result',
    cardMoves: 'in {n} moves',
    cardInvite: 'Play me!',
    shareResultWin: 'I won on Pieces Fight! chess.funnyfunny.cloud',
    shareResultLoss: 'Just played Pieces Fight. chess.funnyfunny.cloud',
    shareResultDraw: 'Draw on Pieces Fight! chess.funnyfunny.cloud',
    streakLabel: '{n}-day streak',
    offlineBanner: 'You are offline. AI/local still work; online matching pauses.',
    privacy: 'Privacy',
    installHint: 'Add to your home screen for a quick launch.',
    installAction: 'Install',
    recentRooms: 'Recent rooms',
    recentRoomsEmpty: 'No rooms yet.',
    lastResult: 'Last',
    dailyDuel: 'Daily duel',
    dailyDuelDone: 'Done today',
    dailyDuelHint: 'A fresh midgame vs AI each day',
    rivalsTitle: 'Recent rivals',
    rivalsEmpty: 'No rivals yet.',
    replayMoves: 'Moves',
    replayTitle: 'Replay',
    replayEmpty: 'No move list for this game.',
    replayPlay: 'Play',
    replayPause: 'Pause',
    replayPrev: 'Previous',
    replayNext: 'Next',
    replayStart: 'Start',
    replayEnd: 'End',
    replayOpen: 'Replay',
    nearbyTitle: 'Nearby',
    nearbyHeadline: 'Play next to each other',
    nearbyBody: 'Join with a code over Wi‑Fi/internet. Moves sync over WebRTC — no Bluetooth chip required.',
    nearbyHint: 'Host a code or join one.',
    nearbyYourCode: 'Your code',
    nearbyHost: 'Wait on this code',
    nearbyJoinLabel: 'Their code',
    nearbyJoin: 'Join with code',
    nearbyHosting: 'Waiting for opponent…',
    nearbyJoining: 'Connecting…',
    nearbyConnected: 'Connected!',
    nearbyNeedOnline: 'Nearby duel needs online signaling (Supabase).',
    nearbyFail: 'Could not connect.',
    nearbyPeerLeft: 'Opponent left.',
    nearbyOpen: 'Nearby duel',
    nearbyShare: 'Share invite',
    nearbyShareCopied: 'Invite link copied',
    nearbyQrHint: 'Opponent scans the QR or opens the link',
  },
}

export function getDict(locale: UiLocale): Dict {
  return DICT[locale] ?? DICT.en
}

export function fillTemplate(
  template: string,
  vars: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}
