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

/** Viral / singularity ideas — ship later, tease now */
export const COMING_SOON = [
  {
    id: 'singularity',
    nameKo: '특이점 체스',
    tagline: 'AI가 판을 삼키는 바이럴 모드 · 곧 공개',
  },
  {
    id: 'clip-farm',
    nameKo: '클립 농장',
    tagline: '전투신 자동 숏폼 · 공유 버튼 예정',
  },
] as const

export const SKINS: Record<SkinId, SkinTheme> = {
  mac1988: {
    id: 'mac1988',
    name: 'Macintosh 1988',
    nameKo: '1988 매킨토시',
    tagline: '원조 배틀 체스 · 칸 위 칼싸움',
    accentLabel: 'Est. 1988',
    combatTitle: 'Sword Fight',
    combatJoiner: ' ⚔ ',
    combatVerb: '베어넘김',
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
    // Walk onto the square → clang → finish (Battle Chess capture vibe)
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
      '전장에 오신 걸 환영하오. 말이 스스로 싸운다네.',
      '1988년 아레나의 불꽃이 다시 켜졌군.',
      '한 수 한 수가 결투요. 채팅으로도 도발 가능하오.',
    ],
    taunts: [
      '그 수… 꽤 대담하군.',
      '내 나이트가 이미 냄새를 맡았다.',
      '체크를 두려워하는가?',
      '폰 한 명이 왕국을 뒤집기도 하지.',
    ],
    combatLines: {
      p: ['보병도 칼은 든다!', '전진! 그리고 또 전진!'],
      n: ['말발굽이 울린다!', '옆구리로 파고든다!'],
      b: ['대각선은 내 성역이다.', '성스러운 일격!'],
      r: ['성벽이 무너진다!', '직선으로 꿰뚫는다!'],
      q: ['여왕의 심판이다.', '전장을 지배하리라.'],
      k: ['왕좌는 물러서지 않는다.', '최후의 명령이다!'],
    },
    quickReplies: ['잘 싸워라!', '그 룩은 내 거다', '체크메이트 간다', '긴장해 봐'],
    mateWin: [
      '흑이 왕을 쓰러뜨렸다. 아레나가 침묵한다.',
      '백이 왕을 쓰러뜨렸다. 횃불이 환호한다.',
    ],
  },

  pixel: {
    id: 'pixel',
    name: 'Pixel Grid',
    nameKo: '도트 격자',
    tagline: '16×16 격자 · nearest 확대 · 제한 팔레트 (pixelcore 원칙)',
    accentLabel: '16×16',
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
      '격자 고정. 팔레트 고정. 흐릿한 픽셀은 허용하지 않는다.',
      '16×16 말이 정수 배로만 커진다. 믹셀 금지!',
      '도트 아레나 입장. 한 칸 한 칸이 선명한 사각형이다.',
    ],
    taunts: [
      '그 수, 팔레트 밖이야.',
      '부드러운 보간은 여기 없다.',
      '체크도 픽셀 단위로.',
      '안티에일리어싱? 거절한다.',
    ],
    combatLines: {
      p: ['한 칸 전진!', '도트 스텝!'],
      n: ['L자 점프!', '격자 킥!'],
      b: ['대각선 타일!', '비스듬히 삭제!'],
      r: ['파일 스윕!', '성벽 픽셀!'],
      q: ['퀸 스프라이트!', '전장 클리어!'],
      k: ['킹 히트박스!', '최종 프레임!'],
    },
    quickReplies: ['선명해!', '믹셀 금지', '한 판 더', 'GG'],
    mateWin: ['흑 클리어! STAGE CLEAR', '백 클리어! STAGE CLEAR'],
  },

  slime: {
    id: 'slime',
    name: 'Slime Party',
    nameKo: '슬라임 파티',
    tagline: '애들용 · 말랑말랑 슬라임들이 튕기며 싸워요',
    accentLabel: 'Kids Mode',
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
      '말랑 아레나에 온 걸 환영해! 슬라임들이 뛰어다닐 거야.',
      '폭신폭신 전투 개시! 다치지 않게… 그래도 튕길 거야.',
      '아이들 모드 ON. 귀여워도 규칙은 진짜 체스야.',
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
    tagline: '깔끔한 기본 아레나 · 짧은 섬광 연출',
    accentLabel: 'Standard',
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
      '기본 아레나입니다. 규칙에 집중하세요.',
      '스탠다드 모드 — 연출은 짧고 판은 선명합니다.',
      '준비되면 수를 두세요.',
    ],
    taunts: ['좋은 교환이군.', '압박이 들어온다.', '센터를 봐.', '시간이 없어.'],
    combatLines: {
      p: ['전진 완료.', '교환.'],
      n: ['포크!', '점프 착지.'],
      b: ['대각선 정리.', '라인 개방.'],
      r: ['파일 장악.', '백랭크 위협.'],
      q: ['퀸 액티브.', '압도적 교환.'],
      k: ['세이프티 우선.', '엔드게임.'],
    },
    quickReplies: ['나이스', '실수?', '다시', '집중'],
    mateWin: ['흑 승리 — 깔끔한 메이트.', '백 승리 — 깔끔한 메이트.'],
  },

  classic: {
    id: 'classic',
    name: 'Classic Club',
    nameKo: '클래식',
    tagline: 'Lichess 감성 · 그린 하이라이트 · 담백한 말',
    accentLabel: 'Club',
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
      '클럽 보드에 오신 걸 환영합니다.',
      '클래식 스킨 — 연출은 최소, 수는 최대.',
      'Lichess 감성으로 담백하게 두세요.',
    ],
    taunts: ['GM 라인?', '블런더 주의.', '정확도 올려.', '타임 컨트롤 상상 중.'],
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
    tagline: '오덕용 · 반짝 포즈와 하트 빔 결투',
    accentLabel: '☆ Otaku',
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
      '스타라이트 스테이지에 어서 와! 오늘 상대는… 너야☆',
      '미소녀 유닛 출격. 하트 게이지는 체스판에 있어!',
      '덕질도 좋고 체크메이트도 좋아. 둘 다 하자!',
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
    tagline: '성인 전용 · 전투신이 한층 야한 미드나잇 아레나',
    accentLabel: '19+ Only',
    combatTitle: 'Midnight Heat',
    combatJoiner: ' ♥ ',
    combatVerb: '길들임…',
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
      '--last-move': 'rgba(255, 61, 127, 0.32)',
      '--page-grad':
        'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(255,61,127,0.28), transparent 55%), radial-gradient(ellipse 70% 50% at 100% 100%, rgba(90,31,56,0.5), transparent 45%), linear-gradient(165deg, #12060c, #1a0810 55%, #2a0f1a)',
    },
    combat: {
      duration: 1700,
      fx: 'heat',
      fxGlyph: '♥',
      attacker: {
        x: [0, 18, 36, 28],
        y: [0, -10, 4, 2],
        rotate: [0, -6, 8, -2],
        scale: [1, 1.08, 1.18, 1.12],
      },
      defender: {
        x: [0, -14, -28, -22],
        y: [0, 6, 2, 8],
        rotate: [0, 8, -6, 4],
        scale: [1, 1.05, 0.95, 0.7],
        opacity: [1, 1, 0.75, 0],
      },
    },
    openers: [
      '벨벳 커튼 뒤의 아레나야. 19세 미만은 나가… 알았지?',
      '말들이 싸우는 방식이 조금… 야해. 그래도 규칙은 체스야.',
      '미드나잇 모드 입장. 숨소리까지 체크에 실리지 않게.',
    ],
    taunts: [
      '그 수… 자극적이네.',
      '천천히 압박할게. 도망은 사치야.',
      '퀸이 너를 빤히 보고 있어.',
      '한 수 더 두면 밤이 길어진다.',
    ],
    combatLines: {
      p: ['가까이… 더.', '숨 막히게 전진.'],
      n: ['옆구리로 스며들어.', '예상 못 한 손길.'],
      b: ['비스듬히 훑어.', '시선이 길어져.'],
      r: ['직선으로 밀어붙여.', '도망갈 칸이 없네.'],
      q: ['여왕의 입맞춤.', '전부 내 거야.'],
      k: ['왕좌에서도 숨이 차.', '최후의 포옹.'],
    },
    quickReplies: ['더 세게', '천천히…', '야해', '한 판 더♥'],
    mateWin: [
      '흑이 승리… 커튼이 다시 내려앉는다.',
      '백이 승리… 밤이 아직 끝나지 않았다.',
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
