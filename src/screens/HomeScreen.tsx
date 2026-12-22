import { lazy, Suspense, useState } from 'react'
import { BookOpen, ChevronRight, Settings as Gear, Swords, Trophy, Users } from 'lucide-react'
import { Face, Portrait } from '../components/Portrait'
import { Sheet } from '../components/Sheet'
import { Stars } from '../components/Stars'
import { OPPONENTS } from '../game/opponents'
import { dailyState, nextBout, useProgress } from '../game/progress'
import type { GameSetup, SavedGame } from '../game/savedGame'
import { useText } from '../lib/i18n/useText'
import type { PieceColor } from '../lib/types'

const OnlineMenu = __ONLINE__ ? lazy(() => import('../online/OnlineMenu')) : null

type Props = {
  saved: SavedGame | null
  onResume: () => void
  onStart: (setup: GameSetup) => void
  onOpen: (screen: 'card' | 'puzzles' | 'records' | 'settings') => void
}

export function HomeScreen({ saved, onResume, onStart, onOpen }: Props) {
  const tx = useText()
  const progress = useProgress()
  const [free, setFree] = useState(false)
  const bout = nextBout(progress)
  const champion = bout >= OPPONENTS.length
  const foe = OPPONENTS[Math.min(bout, OPPONENTS.length - 1)]!
  const daily = dailyState(progress)

  return (
    <main className="home">
      <header className="home__top">
        <h1 className="logo">
          {tx('말들이', 'Pieces')}
          <br />
          {tx('싸운다', 'Fight')}
        </h1>
        <button
          type="button"
          className="icon"
          onClick={() => onOpen('settings')}
          aria-label={tx('설정', 'Settings')}
        >
          <Gear />
        </button>
      </header>

      <section className="poster">
        <p className="poster__bout">
          {champion ? tx('챔피언 방어전', 'Title defence') : tx(`제${bout + 1}경기`, `Bout ${bout + 1}`)}
        </p>
        <div className="poster__fighters">
          <Face piece="p" color="w" mood="angry" gear="band" className="is-you" />
          <b>VS</b>
          <Portrait who={foe} mood="angry" />
        </div>
        <h2>{tx(foe.name)}</h2>
        <p className="poster__sub">{tx(foe.title)}</p>
        <button
          type="button"
          className="btn btn--red btn--big"
          onClick={() => onStart({ kind: 'ai', opponentId: foe.id, ladder: true, you: 'w' })}
        >
          {tx('링에 오르기', 'Step into the ring')}
        </button>
        <button type="button" className="poster__card" onClick={() => onOpen('card')}>
          {tx('대진표', 'Fight card')} {Math.min(bout, OPPONENTS.length)}/{OPPONENTS.length}
          <ChevronRight size={18} />
        </button>
      </section>

      {saved && (
        <button type="button" className="tile tile--resume" onClick={onResume}>
          <strong>{tx('두던 판 이어하기', 'Resume your game')}</strong>
          <span>
            {saved.kind === 'local'
              ? tx('둘이서 한 판', 'Two players')
              : tx(OPPONENTS.find((o) => o.id === saved.opponentId)!.name)}
            {tx(` · ${saved.moves.length}수째`, ` · move ${Math.ceil(saved.moves.length / 2)}`)}
          </span>
        </button>
      )}

      <div className="tiles">
        <button type="button" className="tile tile--daily" onClick={() => onOpen('puzzles')}>
          <BookOpen />
          <strong>{tx('오늘의 훈련', 'Daily training')}</strong>
          <span>
            {daily.complete
              ? tx('오늘 몫 완료', 'Done for today')
              : tx(`메이트 문제 ${daily.done.length}/3`, `Mate puzzles ${daily.done.length}/3`)}
            {daily.streak > 0 && tx(` · ${daily.streak}일째`, ` · day ${daily.streak}`)}
          </span>
        </button>
        <button type="button" className="tile" onClick={() => setFree(true)}>
          <Swords />
          <strong>{tx('자유 대국', 'Free play')}</strong>
          <span>{tx('상대와 색을 골라서', 'Pick a rival and a side')}</span>
        </button>
        <button
          type="button"
          className="tile"
          onClick={() => onStart({ kind: 'local', opponentId: 'sprout', ladder: false, you: 'w' })}
        >
          <Users />
          <strong>{tx('둘이서 한 판', 'Two players')}</strong>
          <span>{tx('한 기기로 번갈아', 'Share one device')}</span>
        </button>
        <button type="button" className="tile" onClick={() => onOpen('records')}>
          <Trophy />
          <strong>{tx('전적', 'Records')}</strong>
          <span>{tx('지난 판 다시보기', 'Replay past games')}</span>
        </button>
      </div>

      {OnlineMenu && (
        <Suspense fallback={null}>
          <OnlineMenu />
        </Suspense>
      )}

      {free && (
        <FreePlay
          onClose={() => setFree(false)}
          onStart={(opponentId, you) => onStart({ kind: 'ai', opponentId, ladder: false, you })}
        />
      )}
    </main>
  )
}

function FreePlay({
  onClose,
  onStart,
}: {
  onClose: () => void
  onStart: (id: string, you: PieceColor) => void
}) {
  const tx = useText()
  const [id, setId] = useState(OPPONENTS[2]!.id)
  const [side, setSide] = useState<PieceColor | 'r'>('w')
  const foe = OPPONENTS.find((o) => o.id === id)!
  return (
    <Sheet title={tx('자유 대국', 'Free play')} onClose={onClose}>
      <p className="fine">{tx('오른쪽으로 갈수록 강합니다', 'Stronger toward the right')}</p>
      <div className="picker" role="radiogroup">
        {OPPONENTS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={o.id === id}
            aria-label={tx(o.name)}
            onClick={() => setId(o.id)}
          >
            <Portrait who={o} mood={o.id === id ? 'angry' : 'calm'} />
          </button>
        ))}
      </div>
      <p className="picker__name">
        <strong>{tx(foe.name)}</strong> {tx(foe.title)}
      </p>
      <div className="segments" role="radiogroup" aria-label={tx('내 색', 'My side')}>
        {(
          [
            ['w', tx('백 (먼저)', 'White')],
            ['b', tx('흑', 'Black')],
            ['r', tx('아무거나', 'Random')],
          ] as const
        ).map(([v, label]) => (
          <button key={v} type="button" role="radio" aria-checked={side === v} onClick={() => setSide(v)}>
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn btn--red"
        onClick={() => onStart(id, side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side)}
      >
        {tx('시작', 'Start')}
      </button>
    </Sheet>
  )
}

export function CardScreen({ onStart }: { onStart: (setup: GameSetup) => void }) {
  const tx = useText()
  const progress = useProgress()
  const bout = nextBout(progress)
  return (
    <ol className="card">
      {OPPONENTS.map((o, i) => {
        const open = i <= bout
        const stars = progress.stars[o.id] ?? 0
        return (
          <li key={o.id} className={i === bout ? 'is-next' : ''}>
            <button
              type="button"
              disabled={!open}
              onClick={() => onStart({ kind: 'ai', opponentId: o.id, ladder: true, you: 'w' })}
            >
              <span className="card__no">{i + 1}</span>
              <Portrait who={o} mood={stars ? 'ko' : 'calm'} className={open ? '' : 'is-locked'} />
              <span className="card__text">
                <strong>{open ? tx(o.name) : '???'}</strong>
                <span>
                  {open ? tx(o.title) : tx('앞 상대를 먼저 이기세요', 'Beat the one before first')}
                </span>
              </span>
              {stars > 0 && <Stars count={stars} />}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
