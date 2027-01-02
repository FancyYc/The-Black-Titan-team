import { useEffect, useRef, useState } from 'react'
import type { Episode } from '../data'

/** 사진이 없는 카드의 3D 모형, WebGL 이 안 되면 뒤에 깔린 윤곽이 그대로 보임 */
export function WatchCanvas({ episode, heightMm }: { episode: Episode; heightMm: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let unmount = () => {}
    import('../three/studio')
      .then(({ mountCard }) => {
        if (!cancelled && ref.current) unmount = mountCard(ref.current, episode, heightMm, () => setReady(true))
      })
      .catch(() => {})
    return () => {
      cancelled = true
      unmount()
    }
  }, [episode, heightMm])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
