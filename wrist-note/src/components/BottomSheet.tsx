import { useDragControls } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState, type ReactNode } from 'react'

const CLOSE_MS = 240

interface Props {
  labelledBy: string
  header: ReactNode
  actions?: ReactNode
  footer: ReactNode
  children: ReactNode
  wide?: boolean
  onClosed: () => void
}

/** 네이티브 dialog 기반 하단 시트: 포커스와 ESC 는 브라우저가, 끌어내리기는 Motion 이 처리 */
export function BottomSheet({ labelledBy, header, actions, footer, children, wide, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dragControls = useDragControls()
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      document.getElementById(labelledBy)?.focus()
    }
  }, [labelledBy])

  // 내려가는 애니메이션이 끝난 뒤 실제로 닫음 (닫히면 눌렀던 곳으로 포커스가 돌아감)
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(() => dialogRef.current?.close(), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [closing])

  const close = () => setClosing(true)

  return (
    <m.dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      data-closing={closing || undefined}
      onCancel={(ev) => {
        ev.preventDefault()
        close()
      }}
      onClose={onClosed}
      onClick={(ev) => ev.target === ev.currentTarget && close()}
      initial={{ y: '100%' }}
      animate={{ y: closing ? '100%' : 0 }}
      transition={closing ? { duration: CLOSE_MS / 1000, ease: 'easeIn' } : { type: 'spring', stiffness: 380, damping: 38 }}
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.9 }}
      onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 500) && close()}
      className={`mx-auto mt-auto mb-0 max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[2px] bg-card text-ink open:flex ${wide ? 'max-w-[480px] lg:max-w-[720px]' : 'max-w-[480px]'}`}
    >
      <header
        onPointerDown={(ev) => !(ev.target as Element).closest('button') && dragControls.start(ev)}
        className="relative flex touch-none items-start justify-between gap-3 border-b border-line pt-5 pb-3.5 pl-5 select-none"
      >
        <span aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 bg-line" />
        <div className="min-w-0">{header}</div>
        <div className="-mt-2 mr-2 flex shrink-0">
          {actions}
          <button
            type="button"
            onClick={close}
            className="min-h-11 min-w-11 cursor-pointer px-3 text-sm text-muted -outline-offset-2 hover:text-ink"
          >
            닫기
          </button>
        </div>
      </header>
      <div data-scroller className="min-h-0 grow overflow-y-auto overscroll-contain px-5 py-5 text-[0.9375rem] leading-relaxed">
        {children}
      </div>
      <footer className="border-t border-line px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</footer>
    </m.dialog>
  )
}
