import { useEffect, useRef, useState, type ReactNode } from 'react'
import { epId, imageUrl, site, type Episode } from '../data'
import { readSize, SIZE_LABELS } from '../size'
import { BottomSheet } from './BottomSheet'
import { HeartIcon } from './HeartIcon'
import { Notice } from './Notice'
import { ShareButton } from './ShareButton'
import { SizeStage } from './SizeStage'
import { Title } from './Title'

interface Props {
  episode: Episode
  liked: boolean
  onLike: () => void
  onClosed: () => void
}

export function EpisodeSheet({ episode: e, liked, onLike, onClosed }: Props) {
  const [photoLoaded, setPhotoLoaded] = useState(false)
  const size = readSize(e)
  // 케이스와 두께는 크기 비교에 이미 나오므로 표에서는 뺌
  const specs = e.specs.filter((s) => s.value && !(size && SIZE_LABELS.includes(s.label)))
  const linkReady = e.status === 'published' && e.url !== ''

  return (
    <BottomSheet
      labelledBy="sheet-title"
      onClosed={onClosed}
      actions={<ShareButton episode={e} />}
      header={
        <>
          <p className="text-[0.8125rem] tracking-small text-muted">
            <span className="font-serif text-sm text-ink">EP.{epId(e.ep)}</span> · {e.keyword}
          </p>
          <h2
            id="sheet-title"
            tabIndex={-1}
            className="mt-1 font-serif text-[1.5625rem] leading-[1.35] tracking-display text-pretty outline-none"
          >
            <Title text={e.title} />
          </h2>
          <p className="mt-1.5 text-[1.0625rem] font-medium tracking-figure">{e.priceLabel}</p>
        </>
      }
      footer={
        <>
          <div className="mb-2.5 flex gap-2">
            <button
              type="button"
              aria-pressed={liked}
              aria-label={`${e.keyword} 찜하기`}
              onClick={onLike}
              className="grid min-h-13 w-13 shrink-0 cursor-pointer place-items-center rounded-[2px] border border-line"
            >
              <HeartIcon filled={liked} className="w-5" />
            </button>
            {linkReady ? (
              <a
                href={e.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex min-h-13 grow items-center justify-center rounded-[2px] bg-ink px-4 text-center font-semibold text-card transition-colors hover:bg-ink/85"
              >
                쿠팡에서 가격·재고 확인하기
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex min-h-13 grow cursor-not-allowed items-center justify-center rounded-[2px] border border-line bg-paper px-4 font-semibold text-muted"
              >
                링크 준비 중
              </button>
            )}
          </div>
          <Notice />
        </>
      }
    >
      <div className="space-y-6">
        <SectionTabs names={['크기', '스펙', '약점', '구매 안내'].filter((n) => n !== '크기' || size)} />
        {e.image && (
          <img
            src={imageUrl(e.image)}
            alt={`${e.keyword} 시계 사진`}
            hidden={!photoLoaded}
            onLoad={() => setPhotoLoaded(true)}
            className="-mt-6 -ml-5 aspect-[4/3] w-[calc(100%+2.5rem)] max-w-none object-cover"
          />
        )}

        {size && (
          <Section name="크기" title="500원 동전 옆에 두면">
            <SizeStage episode={e} size={size} />
          </Section>
        )}

        <Lines items={e.pros} />

        <Section name="스펙" title="상세 스펙">
          <dl className="grid grid-cols-2 gap-x-5">
            {specs.map((s) => (
              <div key={s.label} className="border-t border-line py-2">
                <dt className="text-xs tracking-small text-muted">{s.label}</dt>
                <dd className="leading-snug">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section name="약점" title="솔직한 약점">
          <Lines items={e.cons} />
        </Section>

        <Section name="구매 안내" title="가품 피하는 체크리스트">
          <ul className="space-y-1">
            {(e.checklist ?? site.checklist).map((c) => (
              <li key={c} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-[0.45em] size-3 shrink-0 border border-ink" />
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{site.faq[0].a}</p>
        </Section>
      </div>
    </BottomSheet>
  )
}

function Lines({ items }: { items: string[] }) {
  return (
    <ul className="space-y-0.5">
      {items.map((t) => (
        <li key={t} className="text-pretty">
          {t}
        </li>
      ))}
    </ul>
  )
}

function Section({ name, title, children }: { name: string; title: string; children: ReactNode }) {
  return (
    <section data-section={name} className="scroll-mt-14">
      <h3 className="mb-2.5 text-base font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** 상품 상세 탭: 누르면 해당 위치로, 스크롤하면 지금 보는 곳이 표시됨 */
function SectionTabs({ names }: { names: string[] }) {
  const ref = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState(names[0])
  // 탭으로 이동한 동안에는 누른 탭을 유지하고, 직접 스크롤하면 다시 위치를 따라감
  const pinned = useRef(false)

  useEffect(() => {
    const scroller = ref.current?.closest('[data-scroller]')
    if (!scroller) return
    const unpin = () => (pinned.current = false)
    const update = () => {
      if (pinned.current) return
      const line = scroller.getBoundingClientRect().top + 72
      const sections = [...scroller.querySelectorAll<HTMLElement>('[data-section]')]
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
      const passed = sections.filter((s) => s.getBoundingClientRect().top <= line)
      setCurrent((atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]))?.dataset.section ?? '')
    }
    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    scroller.addEventListener('scroll', update, options)
    for (const type of ['wheel', 'touchmove', 'keydown']) scroller.addEventListener(type, unpin, options)
    return () => controller.abort()
  }, [])

  return (
    <nav ref={ref} aria-label="상세 구역" className="sticky -top-5 z-1 -mx-5 -mt-5 flex border-b border-line bg-card px-3">
      {names.map((name) => (
        <button
          key={name}
          type="button"
          aria-current={current === name || undefined}
          onClick={() => {
            pinned.current = true
            setCurrent(name)
            ref.current
              ?.closest('[data-scroller]')
              ?.querySelector(`[data-section="${name}"]`)
              ?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
          }}
          className={`min-h-11 grow cursor-pointer px-2 text-sm -outline-offset-2 ${current === name ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`}
        >
          {name}
        </button>
      ))}
    </nav>
  )
}
