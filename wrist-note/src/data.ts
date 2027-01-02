import raw from '../data/watches.json'
import { readSize } from './size'

export interface Episode {
  ep: number
  slug: string
  keyword: string
  priceRange: string
  priceLabel: string
  title: string
  /** public 폴더 기준 경로 (예: images/ep01.jpg), 파일이 없으면 다크 프레임 */
  image?: string
  specs: { label: string; value: string }[]
  pros: string[]
  cons: string[]
  /** 이 에피소드에만 다른 체크리스트를 쓸 때 */
  checklist?: string[]
  url: string
  status: string
}

interface SiteData {
  siteUrl: string
  priceRanges: { label: string; emptyText?: string }[]
  checklist: string[]
  faq: { q: string; a: string }[]
  episodes: Episode[]
}

export const site: SiteData = raw

export const DISCLOSURE = '이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다'
export const PRICE_NOTE = '가격과 재고는 링크 이동 시점에 따라 달라질 수 있습니다'

export const MODEL_NOTE = '실물 사진이 아니라 실제 치수로 만든 크기 모형'
export const COIN_LABEL = '500원 동전'
export const MAX_COMPARE = 3

export const imageUrl = (path: string) => import.meta.env.BASE_URL + path.replace(/^\/+/, '')

/** "20만 원대" 에서 20 을 읽음 */
const price = (e: Episode) => Number(e.priceLabel.match(/\d+/)?.[0] ?? Infinity)
const caseMm = (e: Episode) => readSize(e)?.height ?? Infinity

export const SORTS = {
  note: { label: '노트순', compare: () => 0 },
  priceAsc: { label: '낮은 가격순', compare: (a: Episode, b: Episode) => price(a) - price(b) },
  priceDesc: { label: '높은 가격순', compare: (a: Episode, b: Episode) => price(b) - price(a) },
  sizeAsc: { label: '작은 크기순', compare: (a: Episode, b: Episode) => caseMm(a) - caseMm(b) },
}
export type SortKey = keyof typeof SORTS

export const epId = (ep: number) => String(ep).padStart(2, '0')

const normalize = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '')

/** 화면 검색: 띄어쓴 단어가 모두 들어간 노트만 */
export function searchEpisodes(query: string): Episode[] {
  // 한글을 조합하는 도중의 낱자(ㅋ, ㅔ)는 빼고 찾아 결과가 깜빡이지 않게 함
  const words = query
    .normalize('NFC')
    .replace(/[ㄱ-ㅎㅏ-ㅣ]/g, '')
    .split(/\s+/)
    .map(normalize)
    .filter(Boolean)
  return site.episodes.filter((e) => {
    const text = normalize([e.keyword, e.title, e.slug, e.priceLabel, ...e.specs.map((s) => s.value)].join(' '))
    return words.every((w) => text.includes(w))
  })
}

/** 댓글 DM 딥링크 해석: ?ep=01 이 우선, 없으면 ?q=카시오 */
export function resolveDeepLink(search: string): { episode?: Episode; missed?: string } {
  const params = new URLSearchParams(search)

  const num = params.get('ep')?.match(/\d+/)?.[0]
  const byEp = num && site.episodes.find((e) => e.ep === Number(num))
  if (byEp) return { episode: byEp }

  const q = params.get('q')?.trim()
  if (!q || !normalize(q)) return {}
  const needle = normalize(q)
  const byKeyword =
    site.episodes.find((e) => normalize(e.keyword) === needle) ??
    site.episodes.find((e) => normalize(`${e.keyword} ${e.title} ${e.slug}`).includes(needle))
  return byKeyword ? { episode: byKeyword } : { missed: q.slice(0, 20) }
}
