import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DISCLOSURE, epId, PRICE_NOTE, site, type Episode } from '../data'
import { readSize, SIZE_LABELS } from '../size'
import { SizeCompare } from './SizeCompare'
import { Title } from './Title'

const CLOSE_MS = 220

interface Props {
  episode: Episode
  onClosed: () => void
}

/** 네이티브 dialog 기반 하단 시트: 포커스 가두기와 ESC 는 브라우저가 처리 */
export function EpisodeSheet({ episode: e, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [closing, setClosing] = useState(false)
  const size = readSize(e)
  // 케이스와 두께는 크기 비교에 이미 나오므로 표에서는 뺌
  const specs = e.specs.filter((s) => s.value && !(size && SIZE_LABELS.includes(s.label)))
  const linkReady = e.status === 'published' && e.url !== ''

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      titleRef.current?.focus()
    }
  }, [])

  // 내려가는 애니메이션이 끝난 뒤 실제로 닫음 (닫히면 눌렀던 카드로 포커스가 돌아감)
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(() => dialogRef.current?.close(), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [closing])

  const close = () => setClosing(true)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sheet-title"
      data-closing={closing || undefined}
      onCancel={(ev) => {
        ev.preventDefault()
        close()
      }}
      onClose={onClosed}
      onClick={(ev) => ev.target === ev.currentTarget && close()}
      className={`mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[2px] bg-card text-ink open:flex ${closing ? 'animate-sheet-out' : 'animate-sheet-in'}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line pt-4 pb-3.5 pl-5">
        <div>
          <p className="text-[0.8125rem] tracking-small text-muted">
            <span className="font-serif text-sm text-ink">EP.{epId(e.ep)}</span> · {e.keyword}
          </p>
          <h2
            id="sheet-title"
            ref={titleRef}
            tabIndex={-1}
            className="mt-1 font-serif text-[1.5625rem] leading-[1.35] tracking-display text-pretty outline-none"
          >
            <Title text={e.title} />
          </h2>
          <p className="mt-1.5 text-[1.0625rem] font-medium tracking-figure">{e.priceLabel}</p>
        </div>
        <button
          type="button"
          onClick={close}
          className="-mt-2 mr-2 min-h-11 min-w-11 shrink-0 cursor-pointer px-3 text-sm text-muted -outline-offset-2 hover:text-ink"
        >
          닫기
        </button>
      </header>

      <div className="min-h-0 grow space-y-6 overflow-y-auto overscroll-contain px-5 py-5 text-[0.9375rem] leading-relaxed">
        <Lines items={e.pros} />

        {size && (
          <Section title="500원 동전 옆에 두면">
            <SizeCompare size={size} />
          </Section>
        )}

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

      <footer className="border-t border-line px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {linkReady ? (
          <a
            href={e.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="flex min-h-13 items-center justify-center rounded-[2px] bg-ink px-4 text-center font-semibold text-card transition-colors hover:bg-ink/85"
          >
            쿠팡에서 가격·재고 확인하기
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="flex min-h-13 w-full cursor-not-allowed items-center justify-center rounded-[2px] border border-line bg-paper px-4 font-semibold text-muted"
          >
            링크 준비 중
          </button>
        )}
        {/* 시트가 하단 고정 고지를 가리므로 버튼 바로 아래에 같은 고지를 둠 */}
        <p className="mt-2.5 text-center text-xs tracking-small leading-[1.125rem] text-balance">{DISCLOSURE}</p>
        <p className="mt-0.5 text-center text-[0.6875rem] tracking-small leading-[1.125rem] text-muted">{PRICE_NOTE}</p>
      </footer>
    </dialog>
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
