import { useState, type ReactNode } from 'react'
import { PieceGlyph } from '../components/PieceGlyph'
import { Sheet } from '../components/Sheet'
import { resetProgress } from '../game/progress'
import { saveGame } from '../game/savedGame'
import { useI18n } from '../lib/i18n/I18nProvider'
import { useText } from '../lib/i18n/useText'
import { clearMatchHistory } from '../lib/matchHistory'
import { renderResultCard } from '../lib/resultCard'
import { shareApp } from '../lib/shareApp'
import { SKIN_LIST } from '../lib/skins'
import { updateSettings, useSettings, type ShowMode } from '../lib/settings'
import { playUiTap, unlockAudio } from '../lib/sound'

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <div className="setting setting--stack">
      <span>{label}</span>
      <div className="segments" role="radiogroup" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

function Toggle({
  on,
  onChange,
  children,
}: {
  on: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) {
  return (
    <button type="button" className="setting" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>{children}</span>
      <i className="switch" />
    </button>
  )
}

export function SettingsScreen() {
  const tx = useText()
  const s = useSettings()
  const { locale, setLocale, t } = useI18n()
  const [copied, setCopied] = useState(false)
  const [doc, setDoc] = useState<{ title: string; text: string } | null>(null)
  const [wiping, setWiping] = useState(false)

  const openDoc = async (title: string, file: string) => {
    const text = await fetch(file).then((r) => r.text())
    setDoc({ title, text })
  }

  return (
    <div className="page">
      <section className="panel">
        <h2>{tx('판과 말', 'Board and pieces')}</h2>
        <div className="skins" role="radiogroup">
          {SKIN_LIST.map((k) => (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={s.skin === k.id}
              onClick={() => updateSettings({ skin: k.id })}
            >
              <span className="skins__sample">
                <span style={{ background: k.light }}>
                  <PieceGlyph type="n" color="b" skinId={k.id} />
                </span>
                <span style={{ background: k.dark }}>
                  <PieceGlyph type="q" color="w" skinId={k.id} />
                </span>
              </span>
              {tx(k.name)}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>{tx('대국', 'Game')}</h2>
        <Choice<ShowMode>
          label={tx('말 잡을 때 싸움 장면', 'Fight scene on captures')}
          value={s.show}
          options={[
            ['full', tx('제대로', 'Full')],
            ['quick', tx('짧게', 'Quick')],
            ['off', tx('끄기', 'Off')],
          ]}
          onChange={(show) => updateSettings({ show })}
        />
        <Toggle on={s.flip} onChange={(flip) => updateSettings({ flip })}>
          {tx('둘이 둘 때 판 돌리기', 'Turn the board for two players')}
        </Toggle>
        <Toggle
          on={s.sound}
          onChange={(sound) => {
            updateSettings({ sound })
            unlockAudio()
            playUiTap()
          }}
        >
          {tx('소리', 'Sound')}
        </Toggle>
        <Toggle on={s.haptics} onChange={(haptics) => updateSettings({ haptics })}>
          {tx('진동', 'Vibration')}
        </Toggle>
        <Choice
          label={tx('언어', 'Language')}
          value={locale}
          options={[
            ['ko', '한국어'],
            ['en', 'English'],
          ]}
          onChange={setLocale}
        />
      </section>

      <section className="panel">
        <h2>{tx('정보', 'About')}</h2>
        <button
          type="button"
          className="setting"
          onClick={() =>
            void shareApp({
              title: t.brand,
              text: tx('말들이싸운다에서 한 판 붙자!', 'Take me on in Pieces Fight!'),
              card: () =>
                renderResultCard({
                  fen: 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',
                  orientation: 'w',
                  skinId: s.skin,
                  brand: t.brand,
                  headline: t.cardInvite,
                }),
            }).then((r) => setCopied(r === 'copied'))
          }
        >
          {copied ? tx('링크를 복사했어요', 'Link copied') : tx('친구에게 알리기', 'Tell a friend')}
        </button>
        <button
          type="button"
          className="setting"
          onClick={() => void openDoc(tx('개인정보처리방침', 'Privacy policy'), tx('/privacy-ko.txt', '/privacy-en.txt'))}
        >
          {tx('개인정보처리방침', 'Privacy policy')}
        </button>
        <button
          type="button"
          className="setting"
          onClick={() => void openDoc(tx('오픈소스 라이선스', 'Open-source licences'), '/licenses.txt')}
        >
          {tx('오픈소스 라이선스', 'Open-source licences')}
        </button>
        <button type="button" className="setting setting--danger" onClick={() => setWiping(true)}>
          {tx('기록 모두 지우기', 'Erase all records')}
        </button>
        <p className="fine">{tx('버전', 'Version')} 2.0.0</p>
      </section>

      {doc && (
        <Sheet title={doc.title} onClose={() => setDoc(null)}>
          <pre className="doc">{doc.text}</pre>
          <button type="button" className="btn" onClick={() => setDoc(null)}>
            {tx('닫기', 'Close')}
          </button>
        </Sheet>
      )}
      {wiping && (
        <Sheet title={tx('기록을 모두 지울까요?', 'Erase all records?')} onClose={() => setWiping(false)}>
          <p className="fine">
            {tx(
              '대진표, 별, 푼 문제, 전적이 사라지고 되돌릴 수 없습니다.',
              'Your fight card, stars, puzzles and history will be gone for good.',
            )}
          </p>
          <button
            type="button"
            className="btn btn--red"
            onClick={() => {
              resetProgress()
              clearMatchHistory()
              saveGame(null)
              setWiping(false)
            }}
          >
            {tx('지우기', 'Erase')}
          </button>
          <button type="button" className="btn" onClick={() => setWiping(false)}>
            {tx('그대로 두기', 'Keep them')}
          </button>
        </Sheet>
      )}
    </div>
  )
}
