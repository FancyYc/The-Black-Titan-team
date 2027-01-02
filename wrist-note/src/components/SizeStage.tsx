import { useEffect, useRef, useState } from 'react'
import { COIN_LABEL, MODEL_NOTE, type Episode } from '../data'
import type { CaseSize } from '../size'
import { SizeCompare } from './SizeCompare'

const VIEWS = {
  정면: { x: -0.12, y: 0 },
  옆면: { x: -0.06, y: -1.45 },
}
type ViewName = keyof typeof VIEWS
const START = { x: -0.26, y: -0.5 }

/** 500원 동전과 시계 모형을 같은 축척으로 놓고 손으로 돌려보는 무대 */
export function SizeStage({ episode, size }: { episode: Episode; size: CaseSize }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pose = useRef({ ...START })
  const wake = useRef(() => {})
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [view, setView] = useState<ViewName | null>(null)

  useEffect(() => {
    let cancelled = false
    let unmount = () => {}
    import('../three/studio')
      .then((studio) => {
        if (cancelled || !canvasRef.current) return
        wake.current = studio.wake
        unmount = studio.mountStage(canvasRef.current, episode, pose.current, () => setStatus('ready'))
      })
      .catch(() => !cancelled && setStatus('failed'))
    return () => {
      cancelled = true
      unmount()
    }
  }, [episode])

  const turn = (dx: number, dy: number) => {
    pose.current.y += dx
    pose.current.x = Math.max(-0.9, Math.min(0.9, pose.current.x + dy))
    setView(null)
    wake.current()
  }

  if (status === 'failed') return <SizeCompare size={size} />

  return (
    <div>
      <div className="relative -mx-5 aspect-[3/2] overflow-hidden bg-matte">
        <canvas
          ref={canvasRef}
          role="img"
          tabIndex={0}
          aria-label={`${COIN_LABEL} 옆에 놓은 ${episode.keyword} 시계 크기 모형, 방향키로 돌릴 수 있음`}
          onPointerDown={(ev) => {
            ev.currentTarget.setPointerCapture(ev.pointerId)
            drag.current = { x: ev.clientX, y: ev.clientY }
          }}
          onPointerMove={(ev) => {
            if (!drag.current) return
            turn((ev.clientX - drag.current.x) * 0.011, (ev.clientY - drag.current.y) * 0.008)
            drag.current = { x: ev.clientX, y: ev.clientY }
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(ev) => {
            const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[ev.key]
            if (!step) return
            ev.preventDefault()
            turn(step[0], step[1])
          }}
          className={`h-full w-full cursor-grab touch-pan-y -outline-offset-4 outline-card transition-opacity duration-300 active:cursor-grabbing ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        />
        <p className="pointer-events-none absolute bottom-3.5 left-5 text-xs tracking-small text-card/75">밀어서 돌려보기</p>
        <div className="absolute right-0 bottom-0 flex rounded-tl-[2px] bg-card">
          {(Object.keys(VIEWS) as ViewName[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={view === name}
              onClick={() => {
                // 여러 바퀴 돌린 뒤에도 가장 가까운 방향으로 돌아가게 함
                const full = Math.PI * 2
                const turns = Math.round((pose.current.y - VIEWS[name].y) / full)
                Object.assign(pose.current, { x: VIEWS[name].x, y: VIEWS[name].y + turns * full })
                setView(name)
                wake.current()
              }}
              className={`min-h-11 cursor-pointer px-4 text-sm -outline-offset-4 ${view === name ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <dl className="mt-3 flex justify-between gap-3">
        {[
          [COIN_LABEL, '26.5mm'],
          ['케이스', size.caseText],
          ['두께', size.thicknessText],
        ].map(
          ([name, value]) =>
            value && (
              <div key={name}>
                <dt className="text-xs tracking-small text-muted">{name}</dt>
                <dd className="leading-snug">{value}</dd>
              </div>
            ),
        )}
      </dl>
      <p className="mt-2 text-xs tracking-small text-muted">{MODEL_NOTE}</p>
    </div>
  )
}
