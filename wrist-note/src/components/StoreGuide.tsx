import { site } from '../data'

/** 스토어의 배송·교환 안내 자리: 판매자가 아니라는 점과 구매 흐름을 밝힘 */
export function StoreGuide() {
  return (
    <section aria-labelledby="guide-title" className="px-4 pt-10 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-6 lg:px-0 lg:pt-16">
      <h2 id="guide-title" className="font-serif text-[1.4375rem] leading-[1.35] tracking-display lg:text-[1.75rem]">
        사기 전에
      </h2>
      <div className="mt-3 border-t border-line lg:mt-0">
        {site.faq.map(({ q, a }) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 text-[0.9375rem] -outline-offset-2 [&::-webkit-details-marker]:hidden">
              {q}
              <svg
                viewBox="0 0 12 12"
                aria-hidden="true"
                className="size-3 shrink-0 text-muted"
                fill="none"
                stroke="currentColor"
              >
                <path d="M0 6h12" />
                <path d="M6 0v12" className="group-open:hidden" />
              </svg>
            </summary>
            <p className="pb-4 text-[0.9375rem] leading-relaxed text-pretty text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
