export type SkinId =
  | 'mac1988'
  | 'pixel'
  | 'slime'
  | 'default'
  | 'classic'
  | 'anime'
  | 'adult'

export type CombatMotion = {
  attacker: {
    x: number[]
    y: number[]
    rotate: number[]
    scale?: number[]
  }
  defender: {
    x: number[]
    y: number[]
    rotate: number[]
    scale?: number[]
    opacity: number[]
  }
  duration: number
  fx: 'clash' | 'bounce' | 'slash' | 'fade' | 'sparkle' | 'heat'
  fxGlyph: string
}

export type SkinTheme = {
  id: SkinId
  name: string
  nameKo: string
  tagline: string
  accentLabel: string
  combatTitle: string
  combatJoiner: string
  combatVerb: string
  boardClass: string
  pieceStyle: 'sculpted' | 'pixel' | 'slime' | 'geo' | 'classic' | 'chibi' | 'velvet'
  mature?: boolean
  vars: Record<string, string>
  combat: CombatMotion
  openers: string[]
  taunts: string[]
  combatLines: Record<string, string[]>
  quickReplies: string[]
  mateWin: [string, string]
}

export const SKINS: Record<SkinId, SkinTheme> = {
  mac1988: {
    id: 'mac1988',
    name: 'Arena Theater',
    nameKo: '아레나 극장',
    tagline: '잡으면 한판 쇼',
    accentLabel: 'ARENA',
    combatTitle: 'FIGHT',
    combatJoiner: ' ⚔ ',
    combatVerb: '쓰러뜨림',
    boardClass: 'board-frame-wood',
    pieceStyle: 'sculpted',
    vars: {
      '--ink': '#0a0c08',
      '--ink-soft': '#141810',
      '--ember': '#ff7a18',
      '--brass': '#c8f06a',
      '--brass-dim': '#7a9a3a',
      '--parchment': '#e8f5c8',
      '--parchment-dim': '#9aaf78',
      '--board-light': '#c4a574',
      '--board-dark': '#4a3420',
      '--blood': '#e02020',
      '--frame': '#2a180e',
      '--crt-glow': 'rgba(200, 240, 106, 0.45)',
      '--last-move': 'rgba(200, 240, 106, 0.28)',
      '--page-grad':
        'radial-gradient(ellipse 90% 55% at 50% -5%, rgba(255,122,24,0.18), transparent 55%), radial-gradient(ellipse 70% 40% at 85% 90%, rgba(200,240,106,0.08), transparent 50%), linear-gradient(180deg, #12160e 0%, #080a06 55%, #0e120a 100%)',
    },
    combat: {
      duration: 2200,
      fx: 'clash',
      fxGlyph: '⚔',
      attacker: {
        x: [-40, 8, 34, 48, 42, 40],
        y: [0, -4, -10, 6, -2, 0],
        rotate: [0, -4, -18, 22, -8, 0],
        scale: [1, 1, 1.05, 1.12, 1.05, 1],
      },
      defender: {
        x: [20, 0, -8, -18, 8],
        y: [0, 0, 4, 18, 46],
        rotate: [0, -6, 12, 28, 70],
        scale: [1, 1, 1.05, 0.95, 0.75],
        opacity: [1, 1, 1, 0.85, 0],
      },
    },
    openers: [
      '오늘 판 위에 시비 걸러 왔다.',
      '말 아껴 써. 금방 없어진다.',
      '채팅으로 먼저 도발해도 된다.',
    ],
    taunts: [
      '그 수… 자신 있어?',
      '나이트가 네 폰 냄새 맡았어.',
      '체크 피하든지, 울든지.',
      '폰 하나에도 자존심은 있거든.',
      '그 룩, 나 준다고 적혀 있냐?',
      '한 수 더 두면 나 웃는다.',
    ],
    combatLines: {
      p: ['창부터 들이민다!', '한 칸이라도 밀어!'],
      n: ['옆구리 맛 좀 봐라!', '말발굽 준비됐지?'],
      b: ['대각으로 내려찍는다!', '빗겨도 아프다!'],
      r: ['벽이 온다, 피해!', '직선으로 밀어붙여!'],
      q: ['여왕이 화났다!', '판 쓸어버린다!'],
      k: ['왕도 참지 않는다!', '여기서 끝낸다!'],
    },
    quickReplies: ['쫄았냐', '그 룩 내 거다', '메이트 간다', 'ㅋㅋ 실수?'],
    mateWin: ['흑 승. 왕 쓰러졌다.', '백 승. 왕 쓰러졌다.'],
  },

  pixel: {
    id: 'pixel',
    name: 'Pixel Grid',
    nameKo: '도트 격자',
    tagline: '딱딱 떨어지는 도트 말',
    accentLabel: 'DOT',
    combatTitle: 'PIXEL DUEL',
    combatJoiner: ' ■ ',
    combatVerb: '삭제!',
    boardClass: 'board-frame-pixel',
    pieceStyle: 'pixel',
    vars: {
      '--ink': '#1a1c2c',
      '--ink-soft': '#262b44',
      '--ember': '#ef7d57',
      '--brass': '#a7f070',
      '--brass-dim': '#38b764',
      '--parchment': '#f4f4f4',
      '--parchment-dim': '#94b0c2',
      '--board-light': '#e4a672',
      '--board-dark': '#3e8948',
      '--blood': '#e43b44',
      '--frame': '#181425',
      '--crt-glow': 'rgba(167, 240, 112, 0.4)',
      '--last-move': 'rgba(167, 240, 112, 0.35)',
      '--page-grad':
        'linear-gradient(180deg, #262b44 0%, #1a1c2c 40%, #181425 100%)',
    },
    combat: {
      duration: 1100,
      fx: 'bounce',
      fxGlyph: '■',
      attacker: {
        x: [0, 0, 24, 40, 40],
        y: [0, -12, -4, 0, 0],
        rotate: [0, 0, 0, 0, 0],
        scale: [1, 1, 1, 1.05, 1],
      },
      defender: {
        x: [0, 0, -8, 12, 20],
        y: [0, 0, 0, 16, 40],
        rotate: [0, 0, 0, 0, 0],
        scale: [1, 1, 1, 0.9, 0.5],
        opacity: [1, 1, 1, 0.8, 0],
      },
    },
    openers: [
      '도트는 거짓말 안 한다.',
      '흐릿한 수 내지 마.',
      '한 칸씩, 딱딱.',
    ],
    taunts: [
      '그 수 뭉개졌어.',
      '체크도 네모네모야.',
      '한 픽셀 차이로 졌다.',
      '다시 깔자.',
    ],
    combatLines: {
      p: ['한 칸!', '전진!'],
      n: ['점프!', '옆차기!'],
      b: ['대각!', '빗금!'],
      r: ['직진!', '훑는다!'],
      q: ['퀸!', '쓸어!'],
      k: ['킹!', '끝!'],
    },
    quickReplies: ['선명해', '한 판 더', 'GG', '아깝다'],
    mateWin: ['흑 승. CLEAR', '백 승. CLEAR'],
  },

  slime: {
    id: 'slime',
    name: 'Slime Party',
    nameKo: '슬라임 파티',
    tagline: '말랑 말이 튕기며 잡는다',
    accentLabel: 'KIDS',
    combatTitle: 'Boing Battle!',
    combatJoiner: ' → ',
    combatVerb: '흡수!',
    boardClass: 'board-frame-candy',
    pieceStyle: 'slime',
    vars: {
      '--ink': '#1a2433',
      '--ink-soft': '#243447',
      '--ember': '#ff7eb6',
      '--brass': '#7dfff0',
      '--brass-dim': '#5bc4b8',
      '--parchment': '#f4fbff',
      '--parchment-dim': '#c5d6e8',
      '--board-light': '#dff7ff',
      '--board-dark': '#8fd3c8',
      '--blood': '#ff6b9d',
      '--frame': '#3d6b8a',
      '--last-move': 'rgba(255, 126, 182, 0.28)',
      '--page-grad':
        'radial-gradient(ellipse 100% 70% at 20% 0%, rgba(125,255,240,0.25), transparent 50%), radial-gradient(ellipse 80% 60% at 100% 100%, rgba(255,126,182,0.22), transparent 45%), linear-gradient(180deg, #1e2d42 0%, #152033 100%)',
    },
    combat: {
      duration: 1300,
      fx: 'bounce',
      fxGlyph: '✧',
      attacker: {
        x: [0, 20, 40, 50],
        y: [0, -28, 8, -4],
        rotate: [0, -8, 12, 0],
        scale: [1, 1.25, 0.85, 1.1],
      },
      defender: {
        x: [0, -16, -30, 10],
        y: [0, -20, 30, 50],
        rotate: [0, 15, -20, 35],
        scale: [1, 1.2, 0.6, 0.2],
        opacity: [1, 1, 0.8, 0],
      },
    },
    openers: [
      '말랑해도 규칙은 체스야.',
      '보잉! 오늘도 튕긴다.',
      '젤리로 덤벼.',
    ],
    taunts: [
      '푸딩처럼 흔들리지 마~',
      '내 슬라임이 더 통통해!',
      '보잉보잉~ 체크다!',
      '젤리 파워!',
    ],
    combatLines: {
      p: ['퐁!', '통통 점프!'],
      n: ['옆으로 튕긴다!', '말랑 킥!'],
      b: ['사선으로 미끄러져~', '반짝 슬라임!'],
      r: ['직진 젤리!', '성벽도 말랑!'],
      q: ['퀸 슬라임 등장!', '반짝반짝 흡수!'],
      k: ['왕 슬라임은 안 무너져!', '크라운 젤리!'],
    },
    quickReplies: ['귀여워!', '또 튕겨!', '슬라임 최고', '한 판 더~'],
    mateWin: ['흑 슬라임 승리! 보잉~', '백 슬라임 승리! 반짝!'],
  },

  default: {
    id: 'default',
    name: 'Arena Standard',
    nameKo: '기본 모드',
    tagline: '짧은 연출, 빠른 수',
    accentLabel: 'BASIC',
    combatTitle: 'Capture',
    combatJoiner: ' → ',
    combatVerb: '제거',
    boardClass: 'board-frame-steel',
    pieceStyle: 'geo',
    vars: {
      '--ink': '#0d1117',
      '--ink-soft': '#161b22',
      '--ember': '#3d8bfd',
      '--brass': '#58a6ff',
      '--brass-dim': '#388bfd',
      '--parchment': '#e6edf3',
      '--parchment-dim': '#8b949e',
      '--board-light': '#c9d1d9',
      '--board-dark': '#3a4450',
      '--blood': '#f85149',
      '--frame': '#21262d',
      '--last-move': 'rgba(88, 166, 255, 0.22)',
      '--page-grad':
        'radial-gradient(ellipse 90% 60% at 50% 0%, rgba(56,139,253,0.18), transparent 55%), linear-gradient(180deg, #0d1117, #010409)',
    },
    combat: {
      duration: 900,
      fx: 'slash',
      fxGlyph: '/',
      attacker: { x: [0, 44], y: [0, 0], rotate: [0, 0], scale: [1, 1.05] },
      defender: {
        x: [0, 8],
        y: [0, 0],
        rotate: [0, 0],
        scale: [1, 0.7],
        opacity: [1, 0],
      },
    },
    openers: [
      '연출 짧게, 수는 세게.',
      '잡담은 채팅에, 판은 빠르게.',
      '수나 두자.',
    ],
    taunts: ['교환 이득이다.', '센터가 흔들린다.', '시간 없다.', '그 수 위험해.'],
    combatLines: {
      p: ['전진.', '교환!'],
      n: ['포크!', '착지!'],
      b: ['대각 정리.', '라인 열렸다.'],
      r: ['파일 먹었다.', '백랭크!'],
      q: ['퀸 출격.', '이득 교환.'],
      k: ['왕 안전.', '엔드게임.'],
    },
    quickReplies: ['나이스', '실수?', '다시', '집중'],
    mateWin: ['흑 승 — 메이트.', '백 승 — 메이트.'],
  },

  classic: {
    id: 'classic',
    name: 'Classic Club',
    nameKo: '클래식',
    tagline: '클럽판, 담백한 말',
    accentLabel: 'CLUB',
    combatTitle: 'Taken',
    combatJoiner: ' × ',
    combatVerb: '',
    boardClass: 'board-frame-classic',
    pieceStyle: 'classic',
    vars: {
      '--ink': '#262421',
      '--ink-soft': '#302e2b',
      '--ember': '#629924',
      '--brass': '#9bc53d',
      '--brass-dim': '#769b2c',
      '--parchment': '#f0eee4',
      '--parchment-dim': '#b0aea5',
      '--board-light': '#f0d9b5',
      '--board-dark': '#b58863',
      '--blood': '#c33b3b',
      '--frame': '#312e2b',
      '--last-move': 'rgba(155, 199, 0, 0.45)',
      '--page-grad': 'linear-gradient(180deg, #2a2926 0%, #1b1a18 100%)',
    },
    combat: {
      duration: 700,
      fx: 'fade',
      fxGlyph: '×',
      attacker: { x: [0, 0], y: [0, 0], rotate: [0, 0], scale: [1, 1] },
      defender: {
        x: [0, 0],
        y: [0, 0],
        rotate: [0, 0],
        scale: [1, 0.85],
        opacity: [1, 0],
      },
    },
    openers: [
      '담백하게 한 판.',
      '연출은 최소, 수는 최대.',
      '클럽판이야.',
    ],
    taunts: ['GM 라인이야?', '블런더 조심.', '정확도 올려.', '시계 소리 들리냐.'],
    combatLines: {
      p: ['폰 테이크.', '통과!'],
      n: ['나이트 테이크.', '아웃포스트.'],
      b: ['비숍 테이크.', '롱 디아고날.'],
      r: ['룩 테이크.', '세븐스 랭크.'],
      q: ['퀸 테이크.', '트레이드.'],
      k: ['킹 세이프.', '오포지션.'],
    },
    quickReplies: ['gg', '블런더', '한 판 더', '분석하자'],
    mateWin: ['Black wins', 'White wins'],
  },

  anime: {
    id: 'anime',
    name: 'Starlight Girls',
    nameKo: '미소녀 스타라이트',
    tagline: '반짝 포즈 결투',
    accentLabel: '☆',
    combatTitle: 'Star Duel☆',
    combatJoiner: ' ☆ ',
    combatVerb: '리타이어☆',
    boardClass: 'board-frame-starlight',
    pieceStyle: 'chibi',
    vars: {
      '--ink': '#1a1024',
      '--ink-soft': '#2a1838',
      '--ember': '#ff6ad5',
      '--brass': '#ffd6f3',
      '--brass-dim': '#e8a0d0',
      '--parchment': '#fff0fb',
      '--parchment-dim': '#d9b8d0',
      '--board-light': '#ffe6f5',
      '--board-dark': '#8b5fbf',
      '--blood': '#ff4f9a',
      '--frame': '#4a2870',
      '--last-move': 'rgba(255, 106, 213, 0.28)',
      '--page-grad':
        'radial-gradient(ellipse 90% 70% at 80% 0%, rgba(255,106,213,0.28), transparent 50%), radial-gradient(ellipse 70% 50% at 0% 100%, rgba(139,95,191,0.35), transparent 45%), linear-gradient(165deg, #1a1024, #12081a 60%, #241033)',
    },
    combat: {
      duration: 1500,
      fx: 'sparkle',
      fxGlyph: '♡',
      attacker: {
        x: [0, 10, 48, 42],
        y: [0, -24, -6, 0],
        rotate: [0, -8, 8, 0],
        scale: [1, 1.15, 1.2, 1],
      },
      defender: {
        x: [0, -8, -40, -10],
        y: [0, -16, 20, 48],
        rotate: [0, 12, -25, 40],
        scale: [1, 1.1, 0.8, 0.3],
        opacity: [1, 1, 0.6, 0],
      },
    },
    openers: [
      '오늘 상대는 너야☆',
      '하트는 판 위에.',
      '포즈 말고 수!',
    ],
    taunts: [
      '그 수, 팬심으로 봐줄게… 잠시만.',
      '센터 장악은 메인 보컬 담당이야.',
      '블런더는 NG, 포즈는 OK☆',
      '내 비숍 유닛이 눈을 부릅떴어!',
    ],
    combatLines: {
      p: ['센터 돌진☆', '응원봉 스윙!'],
      n: ['사이드 스텝!', '안무 점프!'],
      b: ['스포트라이트 빔!', '대각선 포즈!'],
      r: ['직선 돌진 안무!', '백랭크 피날레!'],
      q: ['센터 잡았어!', '퀸의 독주☆'],
      k: ['리더는 안 무너져!', '커튼콜 준비!'],
    },
    quickReplies: ['귀여워☆', '엔코어!', '그 포즈 뭐야', '한 곡 더'],
    mateWin: [
      '흑 유닛 승리! 앵콜이 끊이지 않아☆',
      '백 유닛 승리! 스포트라이트가 쏟아져!',
    ],
  },

  adult: {
    id: 'adult',
    name: 'Velvet After Dark',
    nameKo: '19금 벨벳',
    tagline: '포옹·숨결·클로즈업 전투 (19+)',
    accentLabel: '19+',
    combatTitle: 'CLOSER…',
    combatJoiner: ' ♥ ',
    combatVerb: '에 파묻힘…',
    boardClass: 'board-frame-velvet',
    pieceStyle: 'velvet',
    mature: true,
    vars: {
      '--ink': '#12060c',
      '--ink-soft': '#2a0f1a',
      '--ember': '#ff3d7f',
      '--brass': '#ffb0c8',
      '--brass-dim': '#c47890',
      '--parchment': '#ffe6ee',
      '--parchment-dim': '#d9a8b8',
      '--board-light': '#f2c4d4',
      '--board-dark': '#5a1f38',
      '--blood': '#ff1f6b',
      '--frame': '#3a1024',
      '--crt-glow': 'rgba(255, 61, 127, 0.45)',
      '--last-move': 'rgba(255, 61, 127, 0.38)',
      '--page-grad':
        'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(255,61,127,0.34), transparent 55%), radial-gradient(ellipse 70% 50% at 100% 100%, rgba(90,31,56,0.55), transparent 45%), linear-gradient(165deg, #12060c, #1a0810 55%, #2a0f1a)',
    },
    combat: {
      // Approach → press together → dip / arch → fade into heat
      duration: 2600,
      fx: 'heat',
      fxGlyph: '♥',
      attacker: {
        x: [-36, -8, 22, 38, 44, 40],
        y: [4, -6, -14, 2, 10, 6],
        rotate: [-4, -10, 6, -8, 12, 4],
        scale: [1, 1.06, 1.14, 1.28, 1.22, 1.1],
      },
      defender: {
        x: [28, 12, -6, -18, -8, -4],
        y: [0, 4, -8, 6, 16, 22],
        rotate: [4, 10, -12, 18, -6, 8],
        scale: [1, 1.05, 1.16, 1.2, 0.92, 0.55],
        opacity: [1, 1, 1, 0.95, 0.55, 0],
      },
    },
    openers: [
      '19 미만은 나가. 여긴 숨이 섞이는 판이야.',
      '규칙은 체스, 연출은… 침대 옆 커튼.',
      '한 수마다 거리가 좁아진다.',
    ],
    taunts: [
      '그 칸… 일부러 비워둔 거지?',
      '도망치면 더 세게 잡을 텐데.',
      '퀸이 무릎 꿇으라고 손짓해.',
      '룩이 길을 막았어. 숨 돌릴 곳 없어.',
      '폰이라도 가슴까지 밀어붙여.',
      '체크는 키스 예고편이야.',
    ],
    combatLines: {
      p: ['무릎 꿇고… 한 칸 더.', '숨이 닿을 때까지 전진.'],
      n: ['허리를 감아 옆구리로.', '예상 못 한 입맞춤 경로.'],
      b: ['빗겨 스치며 옷을 훑어.', '시선만으로도 체크.'],
      r: ['벽으로 몰아 숨구멍을 막아.', '직선으로… 더 깊게.'],
      q: ['여왕의 입술로 끝낸다.', '전부 내 아래에 둬.'],
      k: ['왕좌에서 숨이 차오르게.', '최후의 포옹으로 메이트.'],
    },
    quickReplies: ['더 세게♥', '천천히… 더', '야해 미치겠어', '한 판 더 밤새'],
    mateWin: [
      '흑이 승리… 커튼이 내려도 숨은 안 가라앉는다.',
      '백이 승리… 밤이 아직, 몸이 먼저 항복했다.',
    ],
  },
}

export const SKIN_LIST = Object.values(SKINS)

export function getSkin(id: SkinId): SkinTheme {
  return SKINS[id] ?? SKINS.mac1988
}

export function applySkinVars(id: SkinId) {
  const skin = getSkin(id)
  const root = document.documentElement
  for (const [key, value] of Object.entries(skin.vars)) {
    root.style.setProperty(key, value)
  }
  document.body.style.background = skin.vars['--page-grad'] ?? ''
  root.dataset.skin = id
}

export function isSkinId(value: string): value is SkinId {
  return value in SKINS
}
