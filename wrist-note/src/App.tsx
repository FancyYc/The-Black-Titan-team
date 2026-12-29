import { useEffect, useRef, useState } from 'react'
import { EpisodeCard } from './components/EpisodeCard'
import { Header, INSTAGRAM_URL } from './components/Header'
import { PriceFilter } from './components/PriceFilter'
import { resolveDeepLink, site } from './data'

const ALL = '전체'
const deepLink = resolveDeepLink(window.location.search)

const options = [ALL, ...site.priceRanges.map((r) => r.label)].map((label) => ({
  label,
  count: site.episodes.filter((e) => label === ALL || e.priceRange === label).length,
}))

export default function App() {
  const [filter, setFilter] = useState(ALL)
  const [openSlugs, setOpenSlugs] = useState<string[]>(deepLink.episode ? [deepLink.episode.slug] : [])

  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (deepLink.episode) document.getElementById(deepLink.episode.slug)?.scrollIntoView()
  }, [])

  const visible = site.episodes.filter((e) => filter === ALL || e.priceRange === filter)
  const emptyText = site.priceRanges.find((r) => r.label === filter)?.emptyText ?? '곧 올라올 노트'

  const changeFilter = (label: string) => {
    setFilter(label)
    // 목록 중간에서 필터를 바꾸면 새 목록의 처음으로
    const main = mainRef.current
    if (main && main.getBoundingClientRect().top < 0) main.scrollIntoView()
  }

  const toggle = (slug: string) =>
    setOpenSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))

  return (
    <>
      <div className="mx-auto max-w-[480px] lg:grid lg:max-w-[840px] lg:grid-cols-[264px_480px] lg:justify-between">
        <Header />
        <div className="mt-4 lg:mt-14">
          <main ref={mainRef}>
            <PriceFilter options={options} value={filter} onChange={changeFilter} />
            {deepLink.missed && (
              <p className="px-5 pt-5 text-sm text-muted lg:px-0">
                ‘{deepLink.missed}’ 노트는 아직 없음 · 지금 있는 노트부터 보기
              </p>
            )}
            <div key={filter} className="min-h-[60svh] animate-settle">
              {visible.map((e) => (
                <EpisodeCard key={e.slug} episode={e} open={openSlugs.includes(e.slug)} onToggle={() => toggle(e.slug)} />
              ))}
              {visible.length === 0 && (
                <p className="px-5 py-20 text-center font-serif leading-relaxed lg:px-0">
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
          <footer className="px-5 py-8 text-[0.8125rem] leading-relaxed text-muted lg:px-0">
            <p>가격과 재고는 링크 이동 시점에 따라 달라질 수 있습니다</p>
          </footer>
        </div>
      </div>

      <aside
        aria-label="광고 고지"
        className="fixed inset-x-0 bottom-0 z-20 flex h-(--notice-h) items-center justify-center border-t border-line bg-surface px-5 pb-[env(safe-area-inset-bottom)]"
      >
        <p className="text-center text-xs leading-[1.125rem] text-balance">
          이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다
        </p>
      </aside>
    </>
  )
}
