import { useEffect, useState } from 'react'
import { epId, type Episode } from '../data'

/** 이 시계가 바로 열리는 ?ep= 링크를 공유하거나 복사 */
export function ShareButton({ episode }: { episode: Episode }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 2000)
    return () => clearTimeout(timer)
  }, [message])

  const share = async () => {
    const url = `${location.origin}${location.pathname}?ep=${epId(episode.ep)}`
    const touch = matchMedia('(pointer: coarse)').matches
    try {
      if (touch && navigator.share) {
        await navigator.share({ title: `손목의기록 · ${episode.title}`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setMessage('링크 복사됨')
    } catch (err) {
      // 공유 창을 사용자가 그냥 닫은 경우는 조용히 넘어감
      if (!(err instanceof DOMException && err.name === 'AbortError')) setMessage('복사 안 됨')
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="min-h-11 min-w-11 cursor-pointer px-3 text-sm whitespace-nowrap text-muted -outline-offset-2 hover:text-ink"
    >
      <span aria-live="polite">{message || '공유'}</span>
    </button>
  )
}
