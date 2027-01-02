import { useState } from 'react'
import { epId, imageUrl, type Episode } from '../data'
import { readSize } from '../size'
import { HeartIcon } from './HeartIcon'
import { Title } from './Title'
import { WatchCanvas } from './WatchCanvas'

interface Props {
  episode: Episode
  /** 대표 상품: 모바일은 두 칸 폭, 데스크톱은 왼쪽에 크게 */
  featured: boolean
  liked: boolean
  onLike: () => void
  onOpen: () => void
  compared: boolean
  compareFull: boolean
  onCompare: () => void
}

export function EpisodeCard({ episode: e, featured, liked, onLike, onOpen, compared, compareFull, onCompare }: Props) {
  const [photo, setPhoto] = useState<'loading' | 'ok' | 'none'>(e.image ? 'loading' : 'none')
  const loaded = photo === 'ok'
  // 프레임 세로에 담기는 실제 길이(mm): 일반 카드끼리는 같은 축척
  const heightMm = featured ? 62 : 80
  const size = readSize(e)
  const [amount, unit] = e.priceLabel.split(' ')

  return (
    <article
      id={e.slug}
      className="group relative flex w-full scroll-mt-14 flex-col overflow-hidden rounded-[2px] bg-card has-[h2_:focus-visible]:outline-2 has-[h2_:focus-visible]:outline-offset-2 has-[h2_:focus-visible]:outline-ink"
    >
      {/* 사진이 없을 때는 매트한 프레임에 실측 비율의 윤곽, 그 위에 3D 모형이 얹힘 */}
      <div
        className={`relative overflow-hidden bg-matte [container-type:size] ${featured ? 'aspect-[8/5] lg:aspect-auto lg:grow' : 'aspect-[4/5] lg:aspect-[8/7]'}`}
      >
        {size && !loaded && (
          <div
            aria-hidden="true"
            className="absolute top-[46%] left-1/2 -translate-1/2 bg-matte-raised "
            style={{
              ['--mm' as string]: `calc(100cqh / ${heightMm})`,
              width: `calc(var(--mm) * ${size.width})`,
              height: `calc(var(--mm) * ${size.height})`,
              borderRadius: size.round ? '50%' : 'calc(var(--mm) * 5)',
            }}
          />
        )}
        {size && photo === 'none' && <WatchCanvas episode={e} heightMm={heightMm} />}
        {e.image && photo !== 'none' && (
          <img
            src={imageUrl(e.image)}
            alt={loaded ? `${e.keyword} 시계 사진` : ''}
            decoding="async"
            onLoad={() => setPhoto('ok')}
            onError={() => setPhoto('none')}
            className={`relative h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <p className="absolute top-0 left-0 rounded-br-[2px] bg-card px-2 py-1 text-[0.6875rem] leading-4 tracking-small">
          <span className="font-serif text-xs">EP.{epId(e.ep)}</span>
          <span className="text-muted"> · {e.keyword}</span>
        </p>
        <p className="absolute bottom-0 left-0 rounded-tr-[2px] bg-card px-2 pt-2 pb-0.5 leading-none font-medium tracking-figure">
          <span className="text-[1.375rem] tabular-nums lg:text-[1.75rem]">{amount}</span>
          {unit && <span className="ml-1 text-xs font-normal tracking-small">{unit}</span>}
        </p>
      </div>

      <div className={`flex flex-col px-2 pt-1.5 ${featured ? '' : 'grow'}`}>
        <h2
          className={`font-serif leading-[1.35] tracking-title text-pretty ${featured ? 'text-[1.375rem] lg:text-[1.875rem]' : 'text-[1.0625rem] lg:text-xl'}`}
        >
          {/* 버튼의 가상 요소가 카드 전체를 덮어 어디를 눌러도 열림 */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0"
          >
            <Title text={e.title} />
          </button>
        </h2>
        <div className="mt-auto flex items-center justify-between text-xs tracking-small text-muted">
          <span
            aria-hidden="true"
            className="underline decoration-line underline-offset-4 group-hover:text-ink group-hover:decoration-ink"
          >
            보기
          </span>
          {/* 카드 전체를 덮는 버튼보다 위에 두어 따로 눌리게 함 */}
          <button
            type="button"
            aria-pressed={compared}
            aria-label={`${e.keyword} 비교에 담기`}
            disabled={!compared && compareFull}
            onClick={onCompare}
            className="relative z-1 -mr-2 flex min-h-11 cursor-pointer items-center gap-1.5 px-2 -outline-offset-4 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className={`grid size-3.5 place-items-center border border-ink ${compared ? 'bg-ink' : ''}`}>
              {compared && (
                <svg viewBox="0 0 10 8" aria-hidden="true" className="w-2 stroke-card" fill="none" strokeWidth="1.75">
                  <path d="m1 4 2.8 2.8L9 1" />
                </svg>
              )}
            </span>
            <span className={compared ? 'text-ink' : ''}>비교</span>
          </button>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={liked}
        aria-label={`${e.keyword} 찜하기`}
        onClick={onLike}
        className="absolute top-0 right-0 z-1 grid size-11 cursor-pointer place-items-start justify-items-end -outline-offset-4 outline-card"
      >
        <span className="grid size-8 place-items-center rounded-bl-[2px] bg-card">
          <HeartIcon filled={liked} className="w-4" />
        </span>
      </button>
    </article>
  )
}
