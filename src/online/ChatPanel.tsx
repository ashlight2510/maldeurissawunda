import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n/I18nProvider'
import { useText } from '../lib/i18n/useText'
import type { ChatMessage } from '../lib/types'

export function ChatPanel({
  messages,
  onSend,
}: {
  messages: ChatMessage[]
  onSend: (text: string) => void
}) {
  const { t } = useI18n()
  const tx = useText()
  const [draft, setDraft] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView()
  }, [messages])

  const submit = (text: string) => {
    if (!text.trim()) return
    onSend(text.trim().slice(0, 140))
    setDraft('')
  }
  const quick = [
    tx('잘 부탁해요', 'Good luck'),
    tx('그 룩 내 거다', 'That rook is mine'),
    tx('좋은 수!', 'Nice move!'),
    tx('한 판 더?', 'Rematch?'),
  ]
  return (
    <div className="chat">
      <div className="chat__log">
        {messages.map((m) => (
          <p key={m.id} className={`chat__line chat__line--${m.from}`}>
            {m.text}
          </p>
        ))}
        <div ref={end} />
      </div>
      <div className="chat__quick">
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => submit(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(draft)
        }}
      >
        <input
          value={draft}
          maxLength={140}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.chatPlaceholder}
          aria-label={t.chat}
        />
        <button type="submit" className="btn btn--red">
          {t.send}
        </button>
      </form>
    </div>
  )
}
