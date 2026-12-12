import { motion } from 'framer-motion'

type Props = {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function AgeGateModal({ open, onConfirm, onCancel }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md border border-[var(--ember)]/50 bg-[#17060e] p-5 shadow-2xl"
      >
        <p className="font-display text-xs tracking-[0.28em] text-[var(--ember)] uppercase">
          19+ Age Check
        </p>
        <h2 className="font-display mt-2 text-2xl text-[var(--parchment)]">성인 스킨입니다</h2>
        <p className="mt-2 text-sm text-[var(--parchment-dim)]">
          벨벳 모드는 야한 전투 연출과 성인 톤의 대사가 포함됩니다. 만 19세 이상만 이용할 수
          있어요. (미성년자 이용 금지)
        </p>
        <button
          type="button"
          onClick={onConfirm}
          className="mt-5 w-full bg-[var(--ember)] py-3 font-display text-sm tracking-wide text-[#12060c]"
        >
          만 19세 이상입니다
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full border border-[var(--brass-dim)]/50 py-2.5 text-sm text-[var(--parchment-dim)]"
        >
          다른 스킨 볼래요
        </button>
      </motion.div>
    </div>
  )
}
