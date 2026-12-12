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
    tagline: 'Fantasy 기물 · 잡으면 한판 쇼',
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
      '--last-move': 'rgba(255, 196, 48, 0.55)',
      '--mark-select': '#ffe566',
      '--mark-legal': '#fff1a0',
      '--mark-legal-ring': '#2a180e',
      '--mark-capture': '#ff5a00',
      '--mark-coord-on-light': 'rgba(42, 24, 10, 0.72)',
      '--mark-coord-on-dark': 'rgba(255, 236, 200, 0.78)',
      '--radius': '12px',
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
      '--ink': '#16182a',
      '--ink-soft': '#22263f',
      '--ember': '#ff8f6b',
      '--brass': '#b4f57a',
      '--brass-dim': '#4cc978',
      '--parchment': '#f6f7fb',
      '--parchment-dim': '#9bb0c4',
      '--board-light': '#f0c08a',
      '--board-dark': '#3f8f52',
      '--blood': '#e43b44',
      '--frame': '#12101c',
      '--crt-glow': 'rgba(180, 245, 122, 0.38)',
      '--last-move': 'rgba(90, 230, 255, 0.48)',
      '--mark-select': '#ffffff',
      '--mark-legal': '#5ef0ff',
      '--mark-legal-ring': '#181425',
      '--mark-capture': '#ff5a7a',
      '--mark-coord-on-light': 'rgba(24, 20, 37, 0.75)',
      '--mark-coord-on-dark': 'rgba(255, 250, 230, 0.85)',
      '--radius': '0px',
      '--page-grad':
        'linear-gradient(180deg, #22263f 0%, #16182a 45%, #12101c 100%)',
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
    name: 'Horsey Party',
    nameKo: '말랑 호시',
    tagline: '라이체스 Horsey로 통통 결투',
    accentLabel: 'FUN',
    combatTitle: 'Boing Battle!',
    combatJoiner: ' → ',
    combatVerb: '흡수!',
    boardClass: 'board-frame-candy',
    pieceStyle: 'slime',
    vars: {
      '--ink': '#152433',
      '--ink-soft': '#1e3144',
      '--ember': '#ff79c0',
      '--brass': '#7ef5e8',
      '--brass-dim': '#4fb8b0',
      '--parchment': '#f3fbff',
      '--parchment-dim': '#a9c0d4',
      '--board-light': '#e8f8ff',
      '--board-dark': '#6fc4b8',
      '--blood': '#ff6b9d',
      '--frame': '#2f5f7a',
      '--last-move': 'rgba(255, 45, 150, 0.42)',
      '--mark-select': '#ff1f8f',
      '--mark-legal': '#ff2f9a',
      '--mark-legal-ring': '#ffffff',
      '--mark-capture': '#d1006a',
      '--mark-coord-on-light': 'rgba(25, 55, 70, 0.7)',
      '--mark-coord-on-dark': 'rgba(255, 255, 255, 0.88)',
      '--radius': '18px',
      '--page-grad':
        'radial-gradient(ellipse 90% 60% at 15% 0%, rgba(126,245,232,0.22), transparent 52%), radial-gradient(ellipse 70% 50% at 100% 100%, rgba(255,121,192,0.18), transparent 48%), linear-gradient(180deg, #1a2c3f 0%, #121f2c 100%)',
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
    tagline: '짧은 연출, 빠른 수 · California',
    accentLabel: 'BASIC',
    combatTitle: 'Capture',
    combatJoiner: ' → ',
    combatVerb: '제거',
    boardClass: 'board-frame-steel',
    pieceStyle: 'geo',
    vars: {
      '--ink': '#0b0f14',
      '--ink-soft': '#141a22',
      '--ember': '#4d9fff',
      '--brass': '#7eb6ff',
      '--brass-dim': '#4a7fbf',
      '--parchment': '#e8eef5',
      '--parchment-dim': '#8b98a8',
      '--board-light': '#d5dde6',
      '--board-dark': '#44505c',
      '--blood': '#f85149',
      '--frame': '#1c232c',
      '--last-move': 'rgba(50, 140, 255, 0.45)',
      '--mark-select': '#3d9bff',
      '--mark-legal': '#1f7fff',
      '--mark-legal-ring': '#ffffff',
      '--mark-capture': '#ff5a4d',
      '--mark-coord-on-light': 'rgba(20, 28, 40, 0.7)',
      '--mark-coord-on-dark': 'rgba(232, 238, 245, 0.85)',
      '--radius': '10px',
      '--page-grad':
        'radial-gradient(ellipse 80% 50% at 50% -5%, rgba(77,159,255,0.16), transparent 55%), linear-gradient(180deg, #10161e 0%, #080b10 100%)',
    },
    combat: {
      duration: 1200,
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
    tagline: '클럽판 · Merida 기물',
    accentLabel: 'CLUB',
    combatTitle: 'Taken',
    combatJoiner: ' × ',
    combatVerb: '',
    boardClass: 'board-frame-classic',
    pieceStyle: 'classic',
    vars: {
      '--ink': '#1e1d1b',
      '--ink-soft': '#2a2825',
      '--ember': '#81b64c',
      '--brass': '#c0d470',
      '--brass-dim': '#7a9450',
      '--parchment': '#f2f0e6',
      '--parchment-dim': '#a8a69c',
      '--board-light': '#f0d9b5',
      '--board-dark': '#b58863',
      '--blood': '#c33b3b',
      '--frame': '#2c2a27',
      '--last-move': 'rgba(21, 120, 27, 0.55)',
      '--mark-select': '#15781b',
      '--mark-legal': '#15781b',
      '--mark-legal-ring': '#ffffff',
      '--mark-capture': '#c33b3b',
      '--mark-coord-on-light': 'rgba(90, 62, 30, 0.7)',
      '--mark-coord-on-dark': 'rgba(255, 248, 230, 0.82)',
      '--radius': '6px',
      '--page-grad':
        'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(129,182,76,0.1), transparent 55%), linear-gradient(180deg, #262523 0%, #161513 100%)',
    },
    combat: {
      duration: 1050,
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
    name: 'Starlight Spatial',
    nameKo: '스타라이트',
    tagline: 'Spatial 기물 · 반짝 결투',
    accentLabel: '☆',
    combatTitle: 'Star Duel☆',
    combatJoiner: ' ☆ ',
    combatVerb: '리타이어☆',
    boardClass: 'board-frame-starlight',
    pieceStyle: 'chibi',
    vars: {
      '--ink': '#140e1f',
      '--ink-soft': '#221632',
      '--ember': '#ff7ad8',
      '--brass': '#f5d4ff',
      '--brass-dim': '#c99ad8',
      '--parchment': '#fbf2ff',
      '--parchment-dim': '#c8b0d4',
      '--board-light': '#f8e4ff',
      '--board-dark': '#6f4aa8',
      '--blood': '#ff4f9a',
      '--frame': '#3d2460',
      '--last-move': 'rgba(255, 220, 60, 0.5)',
      '--mark-select': '#ffe566',
      '--mark-legal': '#ffe566',
      '--mark-legal-ring': '#3d2460',
      '--mark-capture': '#ff4fbf',
      '--mark-coord-on-light': 'rgba(80, 40, 120, 0.72)',
      '--mark-coord-on-dark': 'rgba(255, 245, 255, 0.88)',
      '--radius': '14px',
      '--page-grad':
        'radial-gradient(ellipse 80% 55% at 85% 0%, rgba(255,122,216,0.2), transparent 52%), radial-gradient(ellipse 60% 45% at 0% 100%, rgba(111,74,168,0.28), transparent 48%), linear-gradient(165deg, #140e1f, #0e0816 60%, #1c1230)',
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
      '--last-move': 'rgba(255, 210, 70, 0.5)',
      '--mark-select': '#ffe566',
      '--mark-legal': '#ffe566',
      '--mark-legal-ring': '#3a1024',
      '--mark-capture': '#ff1f6b',
      '--mark-coord-on-light': 'rgba(90, 30, 50, 0.72)',
      '--mark-coord-on-dark': 'rgba(255, 230, 238, 0.88)',
      '--radius': '14px',
      '--page-grad':
        'radial-gradient(ellipse 90% 70% at 50% 0%, rgba(255,61,127,0.28), transparent 55%), radial-gradient(ellipse 70% 50% at 100% 100%, rgba(90,31,56,0.45), transparent 45%), linear-gradient(165deg, #12060c, #1a0810 55%, #2a0f1a)',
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
