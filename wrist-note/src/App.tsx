import { useEffect, useRef, useState } from 'react'
import { EpisodeCard } from './components/EpisodeCard'
import { EpisodeSheet } from './components/EpisodeSheet'
import { Header, INSTAGRAM_URL } from './components/Header'
import { PriceFilter } from './components/PriceFilter'
import { DISCLOSURE, PRICE_NOTE, resolveDeepLink, site, type Episode } from './data'

const ALL = '전체'
const deepLink = resolveDeepLink(window.location.search)

const options = [ALL, ...site.priceRanges.map((r) => r.label)].map((label) => ({
  label,
  count: site.episodes.filter((e) => label === ALL || e.priceRange === label).length,
}))

export default function App() {
  const [filter, setFilter] = useState(ALL)
  const [active, setActive] = useState<Episode | null>(deepLink.episode ?? null)
  const [filtered, setFiltered] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  // 시트를 닫았을 때 해당 카드가 보이도록 미리 이동
  useEffect(() => {
    if (deepLink.episode) document.getElementById(deepLink.episode.slug)?.scrollIntoView({ block: 'nearest' })
  }, [])

  const visible = site.episodes.filter((e) => filter === ALL || e.priceRange === filter)
  const emptyText = site.priceRanges.find((r) => r.label === filter)?.emptyText ?? '곧 올라올 노트'

  const changeFilter = (label: string) => {
    setFilter(label)
    setFiltered(true)
    // 목록 중간에서 필터를 바꾸면 새 목록의 처음으로
    const main = mainRef.current
    if (main && main.getBoundingClientRect().top < 0) main.scrollIntoView()
  }

  return (
    <>
      <div className="mx-auto max-w-[480px] lg:max-w-[960px]">
        <Header />
        <main ref={mainRef}>
          <PriceFilter options={options} value={filter} onChange={changeFilter} />
          {deepLink.missed && (
            <p className="px-4 pt-4 text-sm text-muted lg:px-0">
              ‘{deepLink.missed}’ 노트는 아직 없음 · 올라온 것부터 보기
            </p>
          )}
          <div key={filter} className={`min-h-[50svh] px-4 pt-3 lg:px-0 lg:pt-6 ${filtered ? 'animate-swap' : ''}`}>
            {visible.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
                {visible.map((e) => (
                  <EpisodeCard key={e.slug} episode={e} onOpen={() => setActive(e)} />
                ))}
                {/* 모바일 2열에서 마지막 칸이 비면 팔로우 안내로 채움 */}
                {visible.length % 2 === 1 && (
                  <p className="self-end px-2 pb-1 font-serif text-[1.0625rem] leading-[1.4] tracking-title lg:hidden">
                    곧 올라올 노트
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 items-center font-sans text-[0.8125rem] tracking-small [word-spacing:normal] text-muted underline decoration-line underline-offset-4"
                    >
                      팔로우하고 먼저 보기
                    </a>
                  </p>
                )}
              </div>
            ) : (
              <p className="py-20 text-center font-serif text-lg leading-relaxed tracking-title">
                {emptyText} ·{' '}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:decoration-ink"
                >
                  팔로우하고 먼저 보기
                </a>
              </p>
            )}
          </div>
        </main>
        <footer className="px-4 py-6 text-xs leading-relaxed tracking-small text-muted lg:px-0">
          <p>{PRICE_NOTE}</p>
        </footer>
      </div>

      <aside
        aria-label="광고 고지"
        className="fixed inset-x-0 bottom-0 z-20 flex h-(--notice-h) items-center justify-center border-t border-line bg-card px-5 pb-[env(safe-area-inset-bottom)]"
      >
        <p className="text-center text-xs leading-[1.125rem] tracking-small text-balance">{DISCLOSURE}</p>
      </aside>

      {active && <EpisodeSheet key={active.slug} episode={active} onClosed={() => setActive(null)} />}
    </>
  )
}
