import { useEffect, useRef, useState, type ReactNode } from 'react'

const CLOSE_MS = 220

interface Props {
  labelledBy: string
  header: ReactNode
  footer: ReactNode
  children: ReactNode
  wide?: boolean
  onClosed: () => void
}

/** 네이티브 dialog 기반 하단 시트: 포커스 가두기와 ESC 는 브라우저가 처리 */
export function BottomSheet({ labelledBy, header, footer, children, wide, onClosed }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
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
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      data-closing={closing || undefined}
      onCancel={(ev) => {
        ev.preventDefault()
        close()
      }}
      onClose={onClosed}
      onClick={(ev) => ev.target === ev.currentTarget && close()}
      className={`mx-auto mt-auto mb-0 max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[2px] bg-card text-ink open:flex ${wide ? 'max-w-[480px] lg:max-w-[720px]' : 'max-w-[480px]'} ${closing ? 'animate-sheet-out' : 'animate-sheet-in'}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line pt-4 pb-3.5 pl-5">
        <div>{header}</div>
        <button
          type="button"
          onClick={close}
          className="-mt-2 mr-2 min-h-11 min-w-11 shrink-0 cursor-pointer px-3 text-sm text-muted -outline-offset-2 hover:text-ink"
        >
          닫기
        </button>
      </header>
      <div className="min-h-0 grow overflow-y-auto overscroll-contain px-5 py-5 text-[0.9375rem] leading-relaxed">{children}</div>
      <footer className="border-t border-line px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">{footer}</footer>
    </dialog>
  )
}
