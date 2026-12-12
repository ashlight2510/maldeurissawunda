import { useEffect, useRef, useState } from 'react'
import { quickReplies } from '../lib/banter'
import type { ChatMessage } from '../lib/types'
import type { SkinId } from '../lib/skins'
import { getSkin } from '../lib/skins'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  messages: ChatMessage[]
  onSend: (text: string) => void
  skinId: SkinId
  compact?: boolean
  /** Desktop side rail: stretch to board column height */
  fillSide?: boolean
}

export function ChatPanel({ messages, onSend, skinId, compact, fillSide }: Props) {
  const { t, locale } = useI18n()
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const skin = getSkin(skinId)
  const chatTitle =
    skinId === 'anime' ? t.stageChat : skinId === 'slime' ? t.slimeChat : t.arenaChat
  const skinLabel = locale === 'en' ? skin.name : skin.nameKo

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const submit = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setDraft('')
  }

  return (
    <div
      className={[
        'chat-panel flex w-full flex-col overflow-hidden',
        fillSide
          ? 'h-[min(38dvh,300px)] min-h-52 sm:h-[min(42dvh,340px)] md:h-full md:min-h-0 md:max-h-[calc(100dvh-var(--game-chrome,5.75rem))]'
          : compact
            ? 'h-[min(42dvh,320px)] min-h-56 sm:h-[min(48dvh,380px)] lg:h-[min(72dvh,560px)] lg:min-h-[420px]'
            : 'h-full min-h-64 lg:min-h-[min(72dvh,560px)]',
      ].join(' ')}
    >
      <div className="flex items-center justify-between border-b border-[var(--brass-dim)]/25 px-3 py-2.5">
        <p className="font-display text-xs tracking-[0.16em] text-[var(--brass)] uppercase">
          {chatTitle}
        </p>
        <span className="text-[11px] text-[var(--parchment-dim)]">{skinLabel}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={[
              'max-w-[92%] px-2.5 py-1.5 text-sm',
              'rounded-[calc(var(--radius)-2px)]',
              m.from === 'you'
                ? 'ml-auto bg-[var(--ember)]/22 text-[var(--parchment)]'
                : m.from === 'herald'
                  ? 'mx-auto bg-transparent text-center text-[var(--brass)] italic'
                  : 'mr-auto bg-[var(--ink-soft)] text-[var(--parchment)]',
            ].join(' ')}
          >
            {m.from !== 'you' && m.from !== 'herald' && (
              <span className="mb-0.5 block text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">
                {m.from === 'piece' ? t.piece : t.rival}
              </span>
            )}
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--brass-dim)]/20 px-2 py-2">
        {quickReplies(skinId).map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => submit(q)}
            className="ui-chip px-2 py-1 text-[11px]"
          >
            {q}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2 border-t border-[var(--brass-dim)]/25 p-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit(draft)
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.chatPlaceholder}
          className="min-w-0 flex-1 border border-[var(--brass-dim)]/40 bg-[var(--ink)] px-3 py-2 text-sm text-[var(--parchment)] outline-none placeholder:text-[var(--parchment-dim)]/50 focus:border-[var(--brass)]"
          style={{ borderRadius: 'var(--radius)' }}
        />
        <button
          type="submit"
          className="btn-arena btn-arena-primary px-3 py-2 text-sm font-semibold"
        >
          {t.send}
        </button>
      </form>
    </div>
  )
}
