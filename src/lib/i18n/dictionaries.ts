export type UiLocale = 'ko' | 'en'

export const UI_LOCALES: UiLocale[] = ['ko', 'en']

export type Dict = {
  brand: string
  playerName: string
  rankedMatch: string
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
  lobby: string
  chat: string
  rematch: string
  check: string
  draw: string
  ranked: string
  local: string
  arenaScore: string
  arenaScoreLine: string
  randomMatch: string
  searching: string
  searchingSupabase: string
  waitingQueue: string
  cancel: string
  matchHintSupabase: string
  matchHintLocal: string
  queueQuiet: string
  clipShare: string
  clipWorking: string
  clipShared: string
  clipSaved: string
  clipFail: string
  close: string
  piece: string
  rival: string
  send: string
  chatPlaceholder: string
  googleSignIn: string
  googleSignOut: string
  rankingTitle: string
  rankingOpen: string
  rankingYou: string
  rankingGames: string
  rankingLoading: string
  rankingEmptyHint: string
  shareAppFail: string
  gameOverWin: string
  gameOverLoss: string
  gameOverDraw: string
  shareResult: string
  cardMoves: string
  cardInvite: string
  shareResultWin: string
  shareResultLoss: string
  shareResultDraw: string
  installHint: string
  installAction: string
  recentRooms: string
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
    playerName: '이름',
    rankedMatch: '랜덤 대국',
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
    lobby: '나가기',
    chat: '채팅',
    rematch: '한 판 더',
    check: '체크!',
    draw: '무승부',
    ranked: '랭크',
    local: '로컬',
    arenaScore: '아레나 점수',
    arenaScoreLine: '점수 {before} → {after} ({delta})',
    randomMatch: '랜덤 대국',
    searching: '상대 찾는 중',
    searchingSupabase: '온라인 대기열 접속 중',
    waitingQueue: '대기 중',
    cancel: '취소',
    matchHintSupabase: '{elapsed}초 · 온라인 매칭',
    matchHintLocal: '{elapsed}초 · 이 컴퓨터 안에서만 찾는 중',
    queueQuiet: '지금은 기다리는 사람이 없네요. 링크로 친구를 부르면 바로 둘 수 있어요.',
    clipShare: '클립 공유',
    clipWorking: '클립 만드는 중…',
    clipShared: '공유했어요.',
    clipSaved: '저장했어요.',
    clipFail: '클립을 만들지 못했어요.',
    close: '닫기',
    piece: '말',
    rival: '상대',
    send: '보내기',
    chatPlaceholder: '도발 한 줄…',
    googleSignIn: 'Google로 로그인',
    googleSignOut: '로그아웃',
    rankingTitle: '아레나 랭킹',
    rankingOpen: '랭킹',
    rankingYou: '내 점수',
    rankingGames: '{n}판',
    rankingLoading: '불러오는 중…',
    rankingEmptyHint: '아직 랭킹 데이터가 없어요. 랜덤 대국을 치면 올라갑니다.',
    shareAppFail: '공유에 실패했어요',
    gameOverWin: '승리!',
    gameOverLoss: '패배',
    gameOverDraw: '무승부',
    shareResult: '결과 자랑하기',
    cardMoves: '{n}수 만에 끝',
    cardInvite: '한 판 붙자!',
    shareResultWin: '말들이싸운다에서 이겼어요!',
    shareResultLoss: '말들이싸운다에서 한 판 했어요.',
    shareResultDraw: '말들이싸운다에서 무승부!',
    installHint: '홈 화면에 두면 앱처럼 바로 열 수 있어요.',
    installAction: '설치',
    recentRooms: '최근 방',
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
    nearbyNeedOnline: '옆자리 대전도 인터넷 연결이 필요해요.',
    nearbyFail: '연결에 실패했어요.',
    nearbyPeerLeft: '상대가 나갔습니다.',
    nearbyOpen: '옆자리 대전',
    nearbyShare: '초대 공유',
    nearbyShareCopied: '초대 링크를 복사했어요',
    nearbyQrHint: '상대가 QR을 찍거나 링크로 들어오면 됩니다',
  },
  en: {
    brand: 'Pieces Fight',
    playerName: 'Name',
    rankedMatch: 'Random match',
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
    lobby: 'Leave',
    chat: 'Chat',
    rematch: 'Play again',
    check: 'Check!',
    draw: 'Draw',
    ranked: 'Ranked',
    local: 'Local',
    arenaScore: 'Arena score',
    arenaScoreLine: 'Score {before} → {after} ({delta})',
    randomMatch: 'Random match',
    searching: 'Looking for a player',
    searchingSupabase: 'Joining online queue',
    waitingQueue: 'In queue',
    cancel: 'Cancel',
    matchHintSupabase: '{elapsed}s · online matchmaking',
    matchHintLocal: '{elapsed}s · searching this computer only',
    queueQuiet: 'Nobody is waiting right now. Invite a friend by link to play at once.',
    clipShare: 'Share clip',
    clipWorking: 'Making clip…',
    clipShared: 'Shared.',
    clipSaved: 'Saved.',
    clipFail: 'Could not make a clip.',
    close: 'Close',
    piece: 'Piece',
    rival: 'Rival',
    send: 'Send',
    chatPlaceholder: 'Trash talk…',
    googleSignIn: 'Continue with Google',
    googleSignOut: 'Sign out',
    rankingTitle: 'Arena ranking',
    rankingOpen: 'Ranking',
    rankingYou: 'Your score',
    rankingGames: '{n} games',
    rankingLoading: 'Loading…',
    rankingEmptyHint: 'No ranked games yet. Play a random match to climb.',
    shareAppFail: 'Could not share',
    gameOverWin: 'You win!',
    gameOverLoss: 'Defeat',
    gameOverDraw: 'Draw',
    shareResult: 'Share result',
    cardMoves: 'in {n} moves',
    cardInvite: 'Play me!',
    shareResultWin: 'I won on Pieces Fight!',
    shareResultLoss: 'Just played Pieces Fight.',
    shareResultDraw: 'Draw on Pieces Fight!',
    installHint: 'Add to your home screen for a quick launch.',
    installAction: 'Install',
    recentRooms: 'Recent rooms',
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
    nearbyNeedOnline: 'Nearby play needs an internet connection too.',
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
