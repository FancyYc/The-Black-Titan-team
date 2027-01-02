import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState } from 'react'
import { CompareBar } from './components/CompareBar'
import { CompareSheet } from './components/CompareSheet'
import { EpisodeCard } from './components/EpisodeCard'
import { EpisodeSheet } from './components/EpisodeSheet'
import { Header, INSTAGRAM_URL } from './components/Header'
import { PriceFilter } from './components/PriceFilter'
import { StoreGuide } from './components/StoreGuide'
import { Toolbar } from './components/Toolbar'
import {
  DISCLOSURE,
  MAX_COMPARE,
  PRICE_NOTE,
  resolveDeepLink,
  searchEpisodes,
  site,
  SORTS,
  type Episode,
  type SortKey,
} from './data'
import { useLikes } from './useLikes'

const ALL = '전체'
const deepLink = resolveDeepLink(window.location.search)

export default function App() {
  const [filter, setFilter] = useState(ALL)
  const [active, setActive] = useState<Episode | null>(deepLink.episode ?? null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('note')
  const [compared, setCompared] = useState<Episode[]>([])
  const [comparing, setComparing] = useState(false)
  const [onlyLiked, setOnlyLiked] = useState(false)
  const { likes, toggle: toggleLike } = useLikes()
  const mainRef = useRef<HTMLElement>(null)

  // 시트를 닫았을 때 해당 카드가 보이도록 미리 이동
  useEffect(() => {
    if (deepLink.episode) document.getElementById(deepLink.episode.slug)?.scrollIntoView({ block: 'nearest' })
  }, [])

  const inRange = (label: string) => (e: Episode) => label === ALL || e.priceRange === label
  const found = searchEpisodes(query).filter((e) => !onlyLiked || likes.includes(e.slug))
  const options = [ALL, ...site.priceRanges.map((r) => r.label)].map((label) => ({
    label,
    count: found.filter(inRange(label)).length,
  }))
  const visible = found.filter(inRange(filter)).sort(SORTS[sort].compare)
  const searching = query.trim() !== ''
  // 아무것도 고르지 않은 첫 진열에서만 맨 앞 시계를 대표로 크게 보여줌
  const storefront = filter === ALL && sort === 'note' && !searching && !onlyLiked
  const mobileCells = visible.length + (storefront ? 1 : 0)
  const emptyText = site.priceRanges.find((r) => r.label === filter)?.emptyText ?? '곧 올라올 노트'

  const changeFilter = (label: string) => {
    setFilter(label)
    // 목록 중간에서 필터를 바꾸면 새 목록의 처음으로
    const main = mainRef.current
    if (main && main.getBoundingClientRect().top < 0) main.scrollIntoView()
  }

  const toggleCompare = (e: Episode) =>
    setCompared((prev) => (prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e].slice(0, MAX_COMPARE)))

  return (
    <>
      <div className={`mx-auto max-w-[480px] lg:max-w-[960px] ${compared.length ? 'pb-(--compare-h)' : ''}`}>
        <Header
          likeCount={likes.filter((slug) => site.episodes.some((e) => e.slug === slug)).length}
          onlyLiked={onlyLiked}
          onToggleLiked={() => {
            setOnlyLiked(!onlyLiked)
            changeFilter(ALL)
          }}
        />
        <Toolbar query={query} onQuery={setQuery} sort={sort} onSort={setSort} />
        <main ref={mainRef}>
          <PriceFilter options={options} value={filter} onChange={changeFilter} />
          {deepLink.missed && (
            <p className="px-4 pt-4 text-sm text-muted lg:px-0">‘{deepLink.missed}’ 노트는 아직 없음 · 올라온 것부터 보기</p>
          )}
          <div className="min-h-[40svh] px-4 pt-3 lg:px-0 lg:pt-6">
            {visible.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
                {/* 필터·정렬·검색이 바뀌면 카드가 제자리를 찾아 미끄러짐 */}
                <AnimatePresence initial={false} mode="popLayout">
                  {visible.map((e, i) => (
                    <m.div
                      key={e.slug}
                      layout="position"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 40, opacity: { duration: 0.18 } }}
                      className={`flex ${storefront && i === 0 ? 'col-span-2 lg:row-span-2' : ''}`}
                    >
                      <EpisodeCard
                        episode={e}
                        featured={storefront && i === 0}
                        liked={likes.includes(e.slug)}
                        onLike={() => toggleLike(e.slug)}
                        onOpen={() => setActive(e)}
                        compared={compared.includes(e)}
                        compareFull={compared.length >= MAX_COMPARE}
                        onCompare={() => toggleCompare(e)}
                      />
                    </m.div>
                  ))}
                </AnimatePresence>
                {/* 모바일 2열에서 마지막 칸이 비면 팔로우 안내로 채움 */}
                {!searching && !onlyLiked && mobileCells % 2 === 1 && (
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
            ) : onlyLiked && likes.length === 0 ? (
              <p className="py-20 text-center font-serif text-lg leading-relaxed tracking-title">
                아직 찜한 시계가 없음
                <button
                  type="button"
                  onClick={() => setOnlyLiked(false)}
                  className="mx-auto mt-1 block min-h-11 cursor-pointer px-3 font-sans text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
                >
                  전체 시계 보기
                </button>
              </p>
            ) : searching ? (
              <div className="py-16 text-center">
                <p className="font-serif text-lg leading-relaxed tracking-title">
                  ‘{query.trim().slice(0, 20)}’ 노트는 {found.length > 0 ? '이 가격대에 없음' : '아직 없음'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('')
                    setFilter(ALL)
                    setOnlyLiked(false)
                  }}
                  className="mt-1 min-h-11 cursor-pointer px-3 text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
                >
                  전체 시계 보기
                </button>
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
        <StoreGuide />
        <footer className="px-4 py-6 text-xs leading-relaxed tracking-small text-muted lg:px-0">
          <p>{PRICE_NOTE}</p>
          <p>사진이 없는 시계는 실제 치수로 만든 모형으로 보여줌</p>
        </footer>
      </div>

      <aside
        aria-label="광고 고지"
        className="fixed inset-x-0 bottom-0 z-20 flex h-(--notice-h) items-center justify-center border-t border-line bg-card px-5 pb-[env(safe-area-inset-bottom)]"
      >
        <p className="text-center text-xs leading-[1.125rem] tracking-small text-balance">{DISCLOSURE}</p>
      </aside>

      <AnimatePresence>
        {compared.length > 0 && (
          <CompareBar episodes={compared} onClear={() => setCompared([])} onCompare={() => setComparing(true)} />
        )}
      </AnimatePresence>
      {comparing && (
        <CompareSheet
          episodes={compared}
          onClosed={() => setComparing(false)}
          onPick={(e) => {
            setComparing(false)
            setActive(e)
          }}
        />
      )}
      {active && (
        <EpisodeSheet
          key={active.slug}
          episode={active}
          liked={likes.includes(active.slug)}
          onLike={() => toggleLike(active.slug)}
          onClosed={() => setActive(null)}
        />
      )}
    </>
  )
}
