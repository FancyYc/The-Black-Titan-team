import raw from '../data/watches.json'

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
  episodes: Episode[]
}

export const site: SiteData = raw

export const DISCLOSURE = '이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다'
export const PRICE_NOTE = '가격과 재고는 링크 이동 시점에 따라 달라질 수 있습니다'

export const epId = (ep: number) => String(ep).padStart(2, '0')

const normalize = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '')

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
