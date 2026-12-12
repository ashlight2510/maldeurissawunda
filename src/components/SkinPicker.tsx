import { PieceGlyph } from './PieceGlyph'
import { SKIN_LIST, type SkinId } from '../lib/skins'

type Props = {
  value: SkinId
  onChange: (id: SkinId) => void
}

export function SkinPicker({ value, onChange }: Props) {
  return (
    <div>
      <p className="text-xs tracking-wide text-[var(--brass-dim)] uppercase">스킨 / 테마</p>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SKIN_LIST.map((skin) => {
          const selected = skin.id === value
          return (
            <button
              key={skin.id}
              type="button"
              onClick={() => onChange(skin.id)}
              className={[
                'min-w-[148px] shrink-0 border px-3 py-3 text-left transition',
                selected
                  ? 'border-[var(--brass)] bg-[var(--brass)]/12'
                  : 'border-[var(--brass-dim)]/35 bg-[#000]/15 hover:border-[var(--brass)]/50',
              ].join(' ')}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex -space-x-2">
                  <PieceGlyph
                    type="q"
                    color="w"
                    skinId={skin.id}
                    className="h-9 w-9"
                  />
                  <PieceGlyph
                    type="n"
                    color="b"
                    skinId={skin.id}
                    className="h-9 w-9"
                  />
                </div>
                {selected && (
                  <span className="text-[10px] tracking-wide text-[var(--brass)] uppercase">
                    ON
                  </span>
                )}
              </div>
              <p className="font-display text-sm text-[var(--parchment)]">{skin.nameKo}</p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[var(--parchment-dim)]">
                {skin.tagline}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
