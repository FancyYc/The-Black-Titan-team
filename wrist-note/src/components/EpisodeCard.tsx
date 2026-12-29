import { useState, type ReactNode } from 'react'
import { epId, site, type Episode } from '../data'
import { DialPlaceholder } from './Dial'

interface Props {
  episode: Episode
  open: boolean
  onToggle: () => void
}

export function EpisodeCard({ episode: e, open, onToggle }: Props) {
  const [imageFailed, setImageFailed] = useState(false)
  const id = epId(e.ep)
  const panelId = `${e.slug}-detail`
  const linkReady = e.status === 'published' && e.url !== ''

  return (
    <article id={e.slug} className="scroll-mt-12 border-b border-line">
      <div className="group relative px-5 pt-6 pb-5 lg:px-0">
        <div className="aspect-[8/5] overflow-hidden bg-surface">
          {e.image && !imageFailed ? (
            <img
              src={import.meta.env.BASE_URL + e.image.replace(/^\/+/, '')}
              alt={`${e.keyword} 시계 사진`}
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <DialPlaceholder label={id} />
          )}
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4">
          <p className="text-sm text-muted">
            <span className="font-serif font-semibold text-ink">EP.{id}</span>
            <span className="ml-2">{e.keyword}</span>
          </p>
          <p className="shrink-0 text-[1.0625rem] font-semibold">{e.priceLabel}</p>
        </div>

        <h2 className="mt-1.5 font-serif text-[1.3125rem] leading-snug font-semibold tracking-tight">
          {/* 버튼의 가상 요소가 카드 요약 전체를 덮어 어디를 눌러도 열림 */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className="cursor-pointer text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
          >
            {e.title}
          </button>
        </h2>

        <ul className="mt-3 space-y-1 text-[0.9375rem] leading-relaxed text-ink/85">
          {e.features.map((f) => (
            <li key={f} className="text-pretty">{f}</li>
          ))}
        </ul>

        <p aria-hidden="true" className="mt-4 text-sm font-medium underline decoration-line underline-offset-4 group-hover:decoration-ink">
          {open ? '접기' : '스펙과 약점 보기'}
        </p>
      </div>

      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        {/* clip 이어야 안쪽 CTA 의 sticky 가 동작함 */}
        <div className="min-h-0 overflow-clip">
          <div className="space-y-7 px-5 pt-2 pb-4 lg:px-0">
            <Section title="상세 스펙">
              <dl>
                {e.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-6 border-b border-line py-2.5 first:border-t">
                    <dt className="shrink-0 text-muted">{s.label}</dt>
                    <dd className={`text-right ${s.value ? '' : 'text-muted'}`}>{s.value || '확인 중'}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title="솔직한 약점">
              <ul className="space-y-1">
                {e.weaknesses.map((w) => (
                  <li key={w} className="text-pretty">{w}</li>
                ))}
              </ul>
            </Section>

            <Section title="가품 피하는 체크리스트">
              <ul className="space-y-1.5">
                {(e.checklist ?? site.checklist).map((c) => (
                  <li key={c} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-[0.4em] size-3 shrink-0 border border-ink" />
                    {c}
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          <div className="sticky bottom-(--notice-h) bg-grain px-5 pt-3 pb-4 lg:px-0">
            {linkReady ? (
              <a
                href={e.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex min-h-13 items-center justify-center bg-ink px-4 text-center font-semibold text-paper transition-colors hover:bg-ink/85"
              >
                쿠팡에서 가격·재고 확인하기
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex min-h-13 w-full cursor-not-allowed items-center justify-center border border-line bg-surface px-4 font-semibold text-muted"
              >
                링크 준비 중
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="text-[0.9375rem] leading-relaxed">
      <h3 className="mb-2.5 font-semibold">{title}</h3>
      {children}
    </section>
  )
}
