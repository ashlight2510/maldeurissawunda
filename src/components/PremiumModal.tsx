import { motion } from 'framer-motion'

type Props = {
  open: boolean
  onClose: () => void
  onPurchase: () => void
  isPremium: boolean
}

export function PremiumModal({ open, onClose, onPurchase, isPremium }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md border border-[var(--brass-dim)] bg-[#17100c] p-5 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--brass)] uppercase">
          Battleboard Premium
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">광고 없는 아레나</h2>
        <p className="mt-2 text-sm text-[var(--parchment-dim)]">
          프리미엄은 배너 광고를 끄고, 결투에만 집중하게 해줍니다. 실제 스토어 결제(Google Play
          Billing) 자리에 샘플 구매를 넣어 두었습니다.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-[var(--parchment)]">
          <li>· 모든 배너 광고 제거</li>
          <li>· 전장 입장 시 프리미엄 문장</li>
          <li>· 추후 스킨/음성팩 확장 자리</li>
        </ul>
        {isPremium ? (
          <p className="mt-5 rounded-sm border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-2 text-sm text-[var(--brass)]">
            이미 프리미엄입니다. 광고 없이 싸우고 있어요.
          </p>
        ) : (
          <button
            type="button"
            onClick={onPurchase}
            className="mt-5 w-full bg-[var(--ember)] py-3 font-display text-sm tracking-wide text-[#1a0e08]"
          >
            ₩4,900 샘플 구매
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full border border-[var(--brass-dim)]/50 py-2.5 text-sm text-[var(--parchment-dim)]"
        >
          닫기
        </button>
      </motion.div>
    </div>
  )
}
