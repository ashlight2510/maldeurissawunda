import type { Skill } from '../engine/search'
import type { PieceType } from '../lib/types'

export type Two = { ko: string; en: string }
export type Gear = 'none' | 'mustache' | 'band' | 'glasses' | 'patch' | 'monocle' | 'bun' | 'lashes' | 'scar'
export type Cue = 'start' | 'hit' | 'hurt' | 'check' | 'checked' | 'win' | 'lose' | 'draw'

export type Opponent = {
  id: string
  name: Two
  title: Two
  piece: PieceType
  gear: Gear
  skill: Skill
  lines: Record<Cue, Two>
}

const two = (ko: string, en: string): Two => ({ ko, en })

/** The fight card, weakest first. Order is the unlock order. */
export const OPPONENTS: Opponent[] = [
  {
    id: 'sprout',
    name: two('꼬마 폰', 'Lil Pawn'),
    title: two('오늘이 데뷔전', 'First fight ever'),
    piece: 'p',
    gear: 'none',
    skill: { depth: 1, ms: 200, noise: 320 },
    lines: {
      start: two('저 오늘 처음이에요!', "It's my first day!"),
      hit: two('어? 제가 이겼어요?', 'Huh? Did I win that?'),
      hurt: two('아야! 살살요!', 'Ow! Go easy!'),
      check: two('이거 체크 맞죠?', 'That is check, right?'),
      checked: two('임금님 도망가요!', 'Run, Your Majesty!'),
      win: two('엄마한테 자랑해야지!', 'Wait till Mom hears!'),
      lose: two('다음엔 더 크게 자랄게요.', "I'll grow. You'll see."),
      draw: two('비긴 것도 잘한 거죠?', 'A draw is good, right?'),
    },
  },
  {
    id: 'uncle',
    name: two('폰 삼촌', 'Uncle Pawn'),
    title: two('말년 폰 23년 차', '23 years a pawn'),
    piece: 'p',
    gear: 'mustache',
    skill: { depth: 2, ms: 300, noise: 210 },
    lines: {
      start: two('승진은 포기했고, 넌 안 봐준다.', 'Gave up on promotion. Not on you.'),
      hit: two('이 맛에 출근하지.', 'This is why I clock in.'),
      hurt: two('산재 처리 되나?', 'Is this covered by insurance?'),
      check: two('사장님 나오시라 해.', 'Tell the boss to come out.'),
      checked: two('어허, 윗선은 건들지 말고.', 'Hey now, leave management alone.'),
      win: two('오늘 저녁은 고기다.', 'Steak tonight.'),
      lose: two('퇴근이나 할란다.', "I'm clocking out."),
      draw: two('이쯤에서 회식하자.', 'Call it even. Dinner?'),
    },
  },
  {
    id: 'clunk',
    name: two('덜컹이', 'Clunk'),
    title: two('착지가 늘 불안한 말', 'Never sticks the landing'),
    piece: 'n',
    gear: 'band',
    skill: { depth: 2, ms: 300, noise: 145 },
    lines: {
      start: two('점프! …어디로 가더라?', 'Jump! Wait, where to?'),
      hit: two('밟았다! 일부러 그랬어!', 'Stomped it! On purpose!'),
      hurt: two('내 다리! 네 개 다 아파!', 'My legs! All four of them!'),
      check: two('히힝! 체크!', 'Neigh! Check!'),
      checked: two('잠깐, 편자 좀 고치고.', 'Hold on, fixing a shoe.'),
      win: two('오늘은 착지 성공!', 'Stuck the landing!'),
      lose: two('L자로 넘어졌네.', 'I fell in an L shape.'),
      draw: two('같이 풀이나 뜯자.', "Let's share some hay."),
    },
  },
  {
    id: 'slant',
    name: two('빗금 선생', 'Prof. Slant'),
    title: two('똑바로 걷는 법을 모름', 'Cannot walk straight'),
    piece: 'b',
    gear: 'glasses',
    skill: { depth: 3, ms: 400, noise: 100 },
    lines: {
      start: two('삐딱하게 보면 답이 보이지.', 'Look at it sideways and it is obvious.'),
      hit: two('대각선은 거짓말을 안 해.', 'Diagonals never lie.'),
      hurt: two('내 안경! 어디 갔어!', 'My glasses! Where are they?'),
      check: two('체크. 받아 적도록.', 'Check. Write that down.'),
      checked: two('흥미로운 가설이군.', 'An interesting hypothesis.'),
      win: two('복습하고 다시 오게.', 'Review it and come back.'),
      lose: two('이론상으론 내가 이겼는데.', 'In theory, I won.'),
      draw: two('각도가 같았군.', 'Our angles matched.'),
    },
  },
  {
    id: 'wall',
    name: two('담벼락', 'The Wall'),
    title: two('비켜 준 적이 없다', 'Has never moved aside'),
    piece: 'r',
    gear: 'scar',
    skill: { depth: 3, ms: 400, noise: 65 },
    lines: {
      start: two('…', '…'),
      hit: two('밀었다.', 'Pushed.'),
      hurt: two('벽돌 하나 빠졌다.', 'Lost a brick.'),
      check: two('막다른 길이다.', 'Dead end.'),
      checked: two('금이 갔나.', 'Is that a crack?'),
      win: two('넘지 못했군.', 'You did not get over.'),
      lose: two('…문을 달아야겠다.', '…I should install a door.'),
      draw: two('서로 벽이었다.', 'We were both walls.'),
    },
  },
  {
    id: 'rider',
    name: two('야간기사', 'Night Knight'),
    title: two('밤에만 두는 말', 'Only plays after dark'),
    piece: 'n',
    gear: 'patch',
    skill: { depth: 4, ms: 500, noise: 45 },
    lines: {
      start: two('불 꺼라. 시작하자.', 'Lights out. Begin.'),
      hit: two('못 봤지? 다들 그래.', "Didn't see me? Nobody does."),
      hurt: two('그쪽 눈은 안 보인다고.', 'That was my blind side.'),
      check: two('뒤를 봐. 체크.', 'Look behind you. Check.'),
      checked: two('누가 불 켰어?', 'Who turned on the lights?'),
      win: two('해 뜨기 전에 끝났군.', 'Done before sunrise.'),
      lose: two('아침이 왔나 보군.', 'Morning already.'),
      draw: two('새벽까지 가 볼까.', 'Until dawn, then?'),
    },
  },
  {
    id: 'edge',
    name: two('모서리 박사', 'Dr. Edge'),
    title: two('구석을 사랑하는 전략가', 'Loves a good corner'),
    piece: 'b',
    gear: 'monocle',
    skill: { depth: 4, ms: 600, noise: 24 },
    lines: {
      start: two('당신의 약한 칸을 이미 찾았소.', 'I have already found your weak square.'),
      hit: two('계산대로요.', 'As calculated.'),
      hurt: two('오차 범위 안이오.', 'Within the margin of error.'),
      check: two('체크. 놀라지 마시오.', 'Check. Do stay calm.'),
      checked: two('변수가 하나 생겼군.', 'A new variable.'),
      win: two('증명 끝.', 'Q.E.D.'),
      lose: two('논문을 철회하겠소.', 'I retract my paper.'),
      draw: two('해가 두 개인 문제였소.', 'The problem had two solutions.'),
    },
  },
  {
    id: 'granny',
    name: two('철벽 할매', 'Granny Fort'),
    title: two('동네 기원 40년 무패', '40 years unbeaten at the park'),
    piece: 'r',
    gear: 'bun',
    skill: { depth: 5, ms: 700, noise: 9 },
    lines: {
      start: two('밥은 먹고 왔냐?', 'Have you eaten, dear?'),
      hit: two('이건 할미가 치운다.', "Granny's tidying this up."),
      hurt: two('요놈 봐라?', 'Well, look at you.'),
      check: two('얘, 임금 관리 좀 해라.', 'Mind your king, dear.'),
      checked: two('아이고 깜짝이야.', 'Goodness, you startled me.'),
      win: two('가서 물 마시고 와.', 'Go drink some water.'),
      lose: two('다 키웠네, 다 키웠어.', "You're all grown up."),
      draw: two('귤이나 까 먹자.', "Let's share an orange."),
    },
  },
  {
    id: 'blaze',
    name: two('불퀸', 'Queen Blaze'),
    title: two('판 위의 모든 칸이 내 것', 'Every square is hers'),
    piece: 'q',
    gear: 'lashes',
    skill: { depth: 7, ms: 500, noise: 0 },
    lines: {
      start: two('무릎 꿇을 준비 됐어?', 'Ready to bow?'),
      hit: two('비켜. 내 칸이야.', 'Move. That square is mine.'),
      hurt: two('…방금 그거, 후회할 거야.', "…You'll regret that."),
      check: two('왕 나와.', 'Bring me the king.'),
      checked: two('감히?', 'How dare you?'),
      win: two('예상보다 오래 버텼네.', 'You lasted longer than I thought.'),
      lose: two('왕관은 잠깐 빌려주는 거야.', "I'm only lending you the crown."),
      draw: two('오늘은 봐줄게.', "I'll let it slide today."),
    },
  },
  {
    id: 'champ',
    name: two('챔피언', 'The Champ'),
    title: two('한 칸씩, 끝까지', 'One square at a time'),
    piece: 'k',
    gear: 'none',
    skill: { depth: 40, ms: 1200, noise: 0 },
    lines: {
      start: two('여기까지 온 건 네가 처음이다.', 'No one has made it this far.'),
      hit: two('서두르지 않는다.', 'I never hurry.'),
      hurt: two('좋은 주먹이다.', 'Good punch.'),
      check: two('체크. 숨 쉬어라.', 'Check. Breathe.'),
      checked: two('재미있어지는군.', 'Now it gets fun.'),
      win: two('벨트는 내가 지킨다.', 'The belt stays here.'),
      lose: two('새 챔피언에게 박수를.', 'Applause for the new champion.'),
      draw: two('재대결을 잡자.', 'We need a rematch.'),
    },
  },
]

export function getOpponent(id: string) {
  return OPPONENTS.find((o) => o.id === id) ?? OPPONENTS[0]!
}
