import { useEffect, useState } from 'react'

const ADS = [
  {
    title: 'Torch Ale — 전장 후의 한 잔',
    body: '샘플 광고 · 실제 AdMob 슬롯으로 교체 가능',
  },
  {
    title: 'Castle Boots 30% OFF',
    body: '프리미엄이면 이런 배너가 사라집니다',
  },
  {
    title: 'Pixel Scrolls Pro',
    body: '샘플 인벤토리 광고 · 출시 시 네트워크 연동',
  },
]

type Props = {
  onUpgrade: () => void
}

export function AdBanner({ onUpgrade }: Props) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % ADS.length)
    }, 5500)
    return () => window.clearInterval(id)
  }, [])

  const ad = ADS[index]!

  return (
    <div
      className="relative flex items-stretch gap-2 border-t border-[var(--brass-dim)]/40 bg-[#100a07] px-3 py-2"
      style={{ paddingBottom: 'calc(0.5rem + var(--safe-bottom))' }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[var(--ember)]/80 font-display text-xs text-[#1a0e08]">
          AD
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--parchment)]">{ad.title}</p>
          <p className="truncate text-[11px] text-[var(--parchment-dim)]">{ad.body}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onUpgrade}
        className="shrink-0 self-center rounded-sm border border-[var(--brass)] px-2.5 py-1.5 text-[11px] tracking-wide text-[var(--brass)] uppercase"
      >
        광고 제거
      </button>
    </div>
  )
}
