import * as m from 'motion/react-m'
import { MAX_COMPARE, type Episode } from '../data'

interface Props {
  episodes: Episode[]
  onClear: () => void
  onCompare: () => void
}

export function CompareBar({ episodes, onClear, onCompare }: Props) {
  const ready = episodes.length >= 2
  return (
    <m.div
      role="region"
      aria-label="비교함"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 420, damping: 40 }}
      className="fixed inset-x-0 bottom-(--notice-h) z-10 mx-auto flex h-(--compare-h) max-w-[480px] items-center justify-between gap-2 bg-ink pr-2 pl-4 text-sm text-card lg:max-w-[960px]"
    >
      <p aria-live="polite" className="min-w-0 truncate">
        {ready ? episodes.map((e) => e.keyword).join(', ') : `${episodes[0].keyword} 담음, 하나 더 고르면 비교`}
        {episodes.length === MAX_COMPARE && <span className="sr-only"> 최대 {MAX_COMPARE}개까지 담음</span>}
      </p>
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 cursor-pointer px-3 text-card/70 -outline-offset-2 outline-card hover:text-card"
        >
          비우기
        </button>
        {ready && (
          <button
            type="button"
            onClick={onCompare}
            className="min-h-11 cursor-pointer rounded-[2px] bg-card px-4 font-semibold text-ink -outline-offset-4"
          >
            {episodes.length}개 비교하기
          </button>
        )}
      </div>
    </m.div>
  )
}
