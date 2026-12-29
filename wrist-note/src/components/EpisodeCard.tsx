import { useState } from 'react'
import { epId, type Episode } from '../data'

interface Props {
  episode: Episode
  onOpen: () => void
}

export function EpisodeCard({ episode: e, onOpen }: Props) {
  const [loaded, setLoaded] = useState(false)

  return (
    <article
      id={e.slug}
      className="group relative flex scroll-mt-14 flex-col overflow-hidden rounded-[2px] bg-card has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
    >
      {/* 사진이 뜨기 전이나 파일이 없을 때는 매트한 다크 프레임만 보임 */}
      <div className="relative aspect-[4/5] overflow-hidden bg-matte">
        {e.image && (
          <img
            src={import.meta.env.BASE_URL + e.image.replace(/^\/+/, '')}
            alt={loaded ? `${e.keyword} 시계 사진` : ''}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.02] ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <p className="absolute top-0 left-0 rounded-br-[2px] bg-card px-2 py-1 text-[0.6875rem] leading-4">
          <span className="font-serif font-semibold">EP.{epId(e.ep)}</span>
          <span className="text-muted"> · {e.keyword}</span>
        </p>
        <p className="absolute bottom-0 left-0 rounded-tr-[2px] bg-card px-2 pt-1.5 text-[0.9375rem] leading-5 font-semibold">
          {e.priceLabel}
        </p>
      </div>

      <div className="flex grow flex-col px-2 pt-1.5 pb-2.5">
        <h2 className="font-serif text-[0.9375rem] leading-snug font-semibold tracking-tight text-pretty lg:text-[1.0625rem]">
          {/* 버튼의 가상 요소가 카드 전체를 덮어 어디를 눌러도 열림 */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0"
          >
            {e.title}
          </button>
        </h2>
        <p aria-hidden="true" className="mt-auto flex items-center justify-between pt-2 text-xs text-muted group-hover:text-ink">
          보기
          <svg viewBox="0 0 24 8" className="h-2 w-6 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor">
            <path d="M0 4h23M19.5.5 23 4l-3.5 3.5" />
          </svg>
        </p>
      </div>
    </article>
  )
}
