export type UiLocale = 'ko' | 'en'

export const UI_LOCALES: UiLocale[] = ['ko', 'en']

export type Dict = {
  brand: string
  tagline: string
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
  matchBackendSupabase: string
  matchBackendLocal: string
  matching: string
  skinTheme: string
  skinOn: string
  skinChange: string
  skinPickHint: string
  soon: string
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
}

export const DICT: Record<UiLocale, Dict> = {
  ko: {
    brand: '말들이싸운다',
    tagline: '랜덤 매칭으로 바로 붙고, 아레나 점수로 랭크가 오릅니다. 테마는 {skin}. 매칭: {backend}',
    accentFallback: 'Arena',
    lang: '언어',
    premium: 'Premium',
    removeAds: '광고 제거',
    playerName: '플레이어 이름',
    aiDifficulty: 'AI 난이도',
    casual: '캐주얼',
    duelist: '결투사',
    warlord: '군주',
    rankedMatch: '랜덤 매칭 (랭크)',
    vsAi: 'AI와 결투',
    localTwo: '같은 기기 2인',
    friendRoom: '다른 기기와',
    roomTitle: '친구 방',
    roomBody:
      '방 코드를 공유하면 다른 폰·탭에서 같이 둘 수 있어요. 상대는 앱이 없어도 링크만 열면 됩니다. (블루투스 근거리 연결은 나중에)',
    roomHost: '방 만들고 공유',
    roomJoinLabel: '방 코드 입력',
    roomJoin: '코드로 입장',
    roomWaiting: '친구 기다리는 중',
    roomCode: '방 코드',
    roomShare: '링크 공유',
    roomShareText: '말들이싸운다 같이 두자! 방 코드 {code}',
    roomCopy: '코드 복사',
    roomCopied: '복사됨',
    roomCopyFail: '복사에 실패했어요',
    roomHint: '같은 Wi‑Fi/서버 또는 Supabase가 켜져 있으면 바로 붙습니다.',
    roomBadCode: '방 코드는 4~6자 영문·숫자이에요',
    matchBackendSupabase: 'Supabase ON',
    matchBackendLocal: '로컬/고스트',
    matching: '매칭',
    skinTheme: '스킨 / 테마',
    skinOn: 'ON',
    skinChange: '바꾸기',
    skinPickHint: '미리보기를 탭해서 바로 적용',
    soon: 'Soon',
    lobby: '로비',
    chat: '채팅',
    rematch: '다시',
    yourTurn: '{name} 차례',
    oppTurn: '{name} 차례',
    whiteTurn: '백 차례',
    blackTurn: '흑 차례',
    aiThinking: 'AI 사고 중…',
    check: '체크!',
    checkWhite: '백 체크!',
    checkBlack: '흑 체크!',
    mateWhite: '흑 승리 — 체크메이트',
    mateBlack: '백 승리 — 체크메이트',
    draw: '무승부',
    ranked: 'Ranked',
    local: 'Local',
    arenaScore: '아레나 점수',
    arenaScoreLine: '아레나 점수 {before} → {after} ({delta})',
    randomMatch: 'Random Match',
    searching: '상대를 찾는 중',
    searchingSupabase: 'Supabase 대기열 접속 중',
    waitingQueue: '대기열에서 기다리는 중',
    linkingNearby: '근처 아레나 상대 연결',
    cancel: '취소',
    matchHint: '{elapsed}s · 두 명이 모이면 즉시 시작',
    matchHintSupabase: '{elapsed}s · Supabase 매칭 · 두 명이면 즉시 시작',
    matchHintLocal: '{elapsed}s · 로컬 대기열 · 두 명이면 즉시 시작',
    youAre: '당신은 {color}',
    white: '백',
    black: '흑',
    rankedIntro: '랭크 매치 · vs {name} ({rating}) · 당신은 {color}',
    premiumTitle: '말들이싸운다 Premium',
    premiumHeadline: '광고 없는 아레나',
    premiumBody:
      '프리미엄은 배너 광고를 끄고, 결투에만 집중하게 해줍니다. 실제 스토어 결제 자리에 샘플 구매를 넣어 두었습니다.',
    premiumBullet1: '· 모든 배너 광고 제거',
    premiumBullet2: '· 전장 입장 시 프리미엄 문장',
    premiumBullet3: '· 추후 스킨/음성팩 확장 자리',
    premiumOwned: '이미 프리미엄입니다. 광고 없이 싸우고 있어요.',
    premiumBuy: '₩4,900 샘플 구매',
    close: '닫기',
    ageTitle: '19+ Age Check',
    ageHeadline: '성인 스킨입니다',
    ageBody:
      '벨벳 모드는 야한 전투 연출과 성인 톤의 대사가 포함됩니다. 만 19세 이상만 이용할 수 있어요. (미성년자 이용 금지)',
    ageConfirm: '만 19세 이상입니다',
    ageCancel: '다른 스킨 볼래요',
    arenaChat: 'Arena Chat',
    stageChat: 'Stage Chat☆',
    slimeChat: 'Slime Chat',
    piece: '말',
    rival: '상대',
    send: '전송',
    chatPlaceholder: '채팅 입력…',
    adSample: '샘플 광고 · 실제 AdMob 슬롯으로 교체 가능',
    removeAdsShort: '광고 제거',
    combatApproach: '말이 칸으로 걸어와 직접 싸운다 — Battle Chess',
    combatBattleChess: '칸 위에서 칼이 맞부딪친다 — Battle Chess style',
    softAdult: 'Soft 19+ scene · fade to velvet',
    tauntWelcome: '도발 환영',
  },
  en: {
    brand: 'Pieces Fight',
    tagline:
      'Jump into ranked matchmaking and climb Arena Score. Theme: {skin}. Match: {backend}',
    accentFallback: 'Arena',
    lang: 'Language',
    premium: 'Premium',
    removeAds: 'Remove ads',
    playerName: 'Player name',
    aiDifficulty: 'AI difficulty',
    casual: 'Casual',
    duelist: 'Duelist',
    warlord: 'Warlord',
    rankedMatch: 'Quick match (ranked)',
    vsAi: 'Duel vs AI',
    localTwo: 'Pass & play',
    friendRoom: 'Other device',
    roomTitle: 'Friend room',
    roomBody:
      'Share a room code so another phone or tab can join. Guests can open the link in a browser—no install required. (Bluetooth nearby play comes later.)',
    roomHost: 'Create & share room',
    roomJoinLabel: 'Enter room code',
    roomJoin: 'Join with code',
    roomWaiting: 'Waiting for friend',
    roomCode: 'Room code',
    roomShare: 'Share link',
    roomShareText: 'Play Pieces Fight with me! Room {code}',
    roomCopy: 'Copy code',
    roomCopied: 'Copied',
    roomCopyFail: 'Could not copy',
    roomHint: 'Pairs instantly on the same match server or when Supabase is configured.',
    roomBadCode: 'Use a 4–6 character letter/number code',
    matchBackendSupabase: 'Supabase ON',
    matchBackendLocal: 'Local / ghost',
    matching: 'Matchmaking',
    skinTheme: 'Skins / themes',
    skinOn: 'ON',
    skinChange: 'Change',
    skinPickHint: 'Tap a preview to apply instantly',
    soon: 'Soon',
    lobby: 'Lobby',
    chat: 'Chat',
    rematch: 'Reset',
    yourTurn: "{name}'s turn",
    oppTurn: "{name}'s turn",
    whiteTurn: 'White to move',
    blackTurn: 'Black to move',
    aiThinking: 'AI thinking…',
    check: 'Check!',
    checkWhite: 'White in check!',
    checkBlack: 'Black in check!',
    mateWhite: 'Black wins — checkmate',
    mateBlack: 'White wins — checkmate',
    draw: 'Draw',
    ranked: 'Ranked',
    local: 'Local',
    arenaScore: 'Arena Score',
    arenaScoreLine: 'Arena Score {before} → {after} ({delta})',
    randomMatch: 'Random Match',
    searching: 'Finding opponent',
    searchingSupabase: 'Joining Supabase queue',
    waitingQueue: 'Waiting in queue',
    linkingNearby: 'Linking a nearby arena rival',
    cancel: 'Cancel',
    matchHint: '{elapsed}s · starts as soon as two players meet',
    matchHintSupabase: '{elapsed}s · Supabase match · starts with two players',
    matchHintLocal: '{elapsed}s · local queue · starts with two players',
    youAre: 'You are {color}',
    white: 'White',
    black: 'Black',
    rankedIntro: 'Ranked · vs {name} ({rating}) · you are {color}',
    premiumTitle: 'Pieces Fight Premium',
    premiumHeadline: 'Ad-free arena',
    premiumBody:
      'Premium hides banner ads so you can focus on the duel. Store billing can replace this sample purchase later.',
    premiumBullet1: '· Remove all banner ads',
    premiumBullet2: '· Premium line on arena entry',
    premiumBullet3: '· Room for skins / voice packs later',
    premiumOwned: 'Premium is on. Fight with no ads.',
    premiumBuy: 'Sample purchase · $4.99',
    close: 'Close',
    ageTitle: '19+ Age Check',
    ageHeadline: 'Adult skin',
    ageBody:
      'Velvet mode includes spicy combat scenes and adult tone lines. 19+ only.',
    ageConfirm: 'I am 19 or older',
    ageCancel: 'Pick another skin',
    arenaChat: 'Arena Chat',
    stageChat: 'Stage Chat☆',
    slimeChat: 'Slime Chat',
    piece: 'Piece',
    rival: 'Rival',
    send: 'Send',
    chatPlaceholder: 'Say something…',
    adSample: 'Sample ad · swap for AdMob later',
    removeAdsShort: 'Remove ads',
    combatApproach: 'Pieces walk onto the square and fight — Battle Chess',
    combatBattleChess: 'Swords clash on the square — Battle Chess style',
    softAdult: 'Soft 19+ scene · fade to velvet',
    tauntWelcome: 'Trash talk welcome',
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
