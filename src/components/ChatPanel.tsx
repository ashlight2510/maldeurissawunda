import { useEffect, useRef, useState } from 'react'
import { quickReplies } from '../lib/banter'
import type { ChatMessage } from '../lib/types'

type Props = {
  messages: ChatMessage[]
  onSend: (text: string) => void
  compact?: boolean
}

export function ChatPanel({ messages, onSend, compact }: Props) {
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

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
        'flex flex-col overflow-hidden border border-[var(--brass-dim)]/40 bg-[#160f0b]/88',
        compact ? 'h-52' : 'h-full min-h-64',
      ].join(' ')}
    >
      <div className="flex items-center justify-between border-b border-[var(--brass-dim)]/30 px-3 py-2">
        <p className="font-display text-xs tracking-[0.2em] text-[var(--brass)] uppercase">
          Arena Chat
        </p>
        <span className="text-[11px] text-[var(--parchment-dim)]">도발 환영</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={[
              'max-w-[92%] rounded-sm px-2.5 py-1.5 text-sm',
              m.from === 'you'
                ? 'ml-auto bg-[var(--ember)]/25 text-[var(--parchment)]'
                : m.from === 'herald'
                  ? 'mx-auto bg-transparent text-center text-[var(--brass)] italic'
                  : 'mr-auto bg-[#2a1c14] text-[var(--parchment)]',
            ].join(' ')}
          >
            {m.from !== 'you' && m.from !== 'herald' && (
              <span className="mb-0.5 block text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">
                {m.from === 'piece' ? '말' : '상대'}
              </span>
            )}
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--brass-dim)]/20 px-2 py-2">
        {quickReplies().map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => submit(q)}
            className="rounded-sm border border-[var(--brass-dim)]/40 px-2 py-1 text-[11px] text-[var(--parchment-dim)] hover:border-[var(--brass)] hover:text-[var(--parchment)]"
          >
            {q}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2 border-t border-[var(--brass-dim)]/30 p-2"
        onSubmit={(e) => {
          e.preventDefault()
          submit(draft)
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="채팅 입력…"
          className="min-w-0 flex-1 rounded-sm border border-[var(--brass-dim)]/40 bg-[#0f0a08] px-3 py-2 text-sm text-[var(--parchment)] outline-none placeholder:text-[var(--parchment-dim)]/50 focus:border-[var(--brass)]"
        />
        <button
          type="submit"
          className="rounded-sm bg-[var(--ember)] px-3 py-2 text-sm font-semibold text-[#1a0e08]"
        >
          전송
        </button>
      </form>
    </div>
  )
}
