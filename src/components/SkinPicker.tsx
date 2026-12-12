import { useState } from 'react'
import { PieceGlyph } from './PieceGlyph'
import { AgeGateModal } from './AgeGateModal'
import { COMING_SOON, SKIN_LIST, getSkin, type SkinId } from '../lib/skins'
import { isAgeVerified, setAgeVerified } from '../lib/storage'
import { useI18n } from '../lib/i18n/I18nProvider'

type Props = {
  value: SkinId
  onChange: (id: SkinId) => void
}

export function SkinPicker({ value, onChange }: Props) {
  const { t, locale } = useI18n()
  const [ageOpen, setAgeOpen] = useState(false)
  const [pendingAdult, setPendingAdult] = useState(false)

  const select = (id: SkinId) => {
    const skin = getSkin(id)
    if (skin.mature && !isAgeVerified()) {
      setPendingAdult(true)
      setAgeOpen(true)
      return
    }
    onChange(id)
  }

  return (
    <div>
      <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">{t.skinTheme}</p>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SKIN_LIST.map((skin) => {
          const selected = skin.id === value
          return (
            <button
              key={skin.id}
              type="button"
              onClick={() => select(skin.id)}
              className={[
                'min-w-[148px] shrink-0 border px-3 py-3 text-left transition',
                selected
                  ? 'border-[var(--brass)] bg-[var(--brass)]/12'
                  : 'border-[var(--brass-dim)]/35 bg-[#000]/15 hover:border-[var(--brass)]/50',
              ].join(' ')}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex -space-x-2">
                  <PieceGlyph type="q" color="w" skinId={skin.id} className="h-9 w-9" />
                  <PieceGlyph type="n" color="b" skinId={skin.id} className="h-9 w-9" />
                </div>
                <div className="flex flex-col items-end gap-0.5">
                  {skin.mature && (
                    <span className="text-[9px] tracking-wide text-[var(--ember)] uppercase">
                      19+
                    </span>
                  )}
                  {selected && (
                    <span className="text-[10px] tracking-wide text-[var(--brass)] uppercase">
                      {t.skinOn}
                    </span>
                  )}
                </div>
              </div>
              <p className="font-display text-sm text-[var(--parchment)]">
                {locale === 'en' ? skin.name : skin.nameKo}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--parchment-dim)]">
                {skin.tagline}
              </p>
            </button>
          )
        })}

        {COMING_SOON.map((item) => (
          <div
            key={item.id}
            className="min-w-[148px] shrink-0 border border-dashed border-[var(--brass-dim)]/40 bg-[#000]/20 px-3 py-3 opacity-80"
          >
            <p className="text-[10px] tracking-wide text-[var(--brass-dim)] uppercase">{t.soon}</p>
            <p className="font-display mt-2 text-sm text-[var(--parchment)]">{item.nameKo}</p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--parchment-dim)]">
              {item.tagline}
            </p>
          </div>
        ))}
      </div>

      <AgeGateModal
        open={ageOpen}
        onConfirm={() => {
          setAgeVerified(true)
          setAgeOpen(false)
          if (pendingAdult) onChange('adult')
          setPendingAdult(false)
        }}
        onCancel={() => {
          setAgeOpen(false)
          setPendingAdult(false)
        }}
      />
    </div>
  )
}
