import raw from '../data/watches.json'

export interface Episode {
  ep: number
  slug: string
  keyword: string
  priceRange: string
  priceLabel: string
  title: string
  /** public 폴더 기준 경로 (예: images/ep01.jpg), 비우면 플레이스홀더 */
  image?: string
  features: string[]
  /** value 를 비우면 화면에 "확인 중" 으로 표시 */
  specs: { label: string; value: string }[]
  weaknesses: string[]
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
