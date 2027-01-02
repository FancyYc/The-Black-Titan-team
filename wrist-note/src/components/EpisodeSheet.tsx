import { useState, type ReactNode } from 'react'
import { epId, imageUrl, site, type Episode } from '../data'
import { readSize, SIZE_LABELS } from '../size'
import { BottomSheet } from './BottomSheet'
import { Notice } from './Notice'
import { SizeStage } from './SizeStage'
import { Title } from './Title'

interface Props {
  episode: Episode
  onClosed: () => void
}

export function EpisodeSheet({ episode: e, onClosed }: Props) {
  const [photoLoaded, setPhotoLoaded] = useState(false)
  const size = readSize(e)
  // 케이스와 두께는 크기 비교에 이미 나오므로 표에서는 뺌
  const specs = e.specs.filter((s) => s.value && !(size && SIZE_LABELS.includes(s.label)))
  const linkReady = e.status === 'published' && e.url !== ''

  return (
    <BottomSheet
      labelledBy="sheet-title"
      onClosed={onClosed}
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
          {linkReady ? (
            <a
              href={e.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="mb-2.5 flex min-h-13 items-center justify-center rounded-[2px] bg-ink px-4 text-center font-semibold text-card transition-colors hover:bg-ink/85"
            >
              쿠팡에서 가격·재고 확인하기
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="mb-2.5 flex min-h-13 w-full cursor-not-allowed items-center justify-center rounded-[2px] border border-line bg-paper px-4 font-semibold text-muted"
            >
              링크 준비 중
            </button>
          )}
          <Notice />
        </>
      }
    >
      <div className="space-y-6">
        {e.image && (
          <img
            src={imageUrl(e.image)}
            alt={`${e.keyword} 시계 사진`}
            hidden={!photoLoaded}
            onLoad={() => setPhotoLoaded(true)}
            className="-mt-5 -ml-5 aspect-[4/3] w-[calc(100%+2.5rem)] max-w-none object-cover"
          />
        )}

        {size && (
          <Section title="500원 동전 옆에 두면">
            <SizeStage episode={e} size={size} />
          </Section>
        )}

        <Lines items={e.pros} />

        <Section title="상세 스펙">
          <dl className="grid grid-cols-2 gap-x-5">
            {specs.map((s) => (
              <div key={s.label} className="border-t border-line py-2">
                <dt className="text-xs tracking-small text-muted">{s.label}</dt>
                <dd className="leading-snug">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="솔직한 약점">
          <Lines items={e.cons} />
        </Section>

        <Section title="가품 피하는 체크리스트">
          <ul className="space-y-1">
            {(e.checklist ?? site.checklist).map((c) => (
              <li key={c} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-[0.45em] size-3 shrink-0 border border-ink" />
                {c}
              </li>
            ))}
          </ul>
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 text-base font-semibold">{title}</h3>
      {children}
    </section>
  )
}
