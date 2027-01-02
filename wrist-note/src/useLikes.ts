import { useEffect, useState } from 'react'

const KEY = 'wrist-note:likes'

function read(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : []
  } catch {
    return []
  }
}

/** 찜은 방문자 기기에만 저장되고 어디로도 전송되지 않음 */
export function useLikes() {
  const [likes, setLikes] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(likes))
    } catch {
      // 저장이 막힌 브라우저에서는 이번 방문 동안만 유지
    }
  }, [likes])

  const toggle = (slug: string) => setLikes((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))

  return { likes, toggle }
}
