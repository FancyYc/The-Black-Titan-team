/** 브랜드 심볼: 원형 다이얼 + 12시 레드 도트 + 4시 용두 */
export function DialMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="41.2" y="21.3" width="2.4" height="5.4" fill="#1A1A1A" transform="rotate(30 24 24)" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="#1A1A1A" strokeWidth="1.25" />
      <circle cx="24" cy="12.5" r="2.1" fill="#D63B43" />
    </svg>
  )
}
