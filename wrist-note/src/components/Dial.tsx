/** 브랜드 심볼: 원형 다이얼 + 12시 레드 도트 + 4시 용두 */
export function DialMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="41.4" y="21" width="3" height="6" fill="#1A1A1A" transform="rotate(30 24 24)" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="#1A1A1A" strokeWidth="1.75" />
      <circle cx="24" cy="12.5" r="2.4" fill="#D63B43" />
    </svg>
  )
}

/** 실사 이미지가 없을 때 쓰는 다이얼 드로잉 */
export function DialPlaceholder({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 480 300" className="h-full w-full" aria-hidden="true">
      <g fill="none" stroke="#1A1A1A">
        <path d="M196 62 204 0M284 62 276 0M196 238l8 62M284 238l-8 62" strokeWidth="1" opacity=".35" />
        <rect x="341" y="141" width="9" height="18" strokeWidth="1" transform="rotate(30 240 150)" />
        <circle cx="240" cy="150" r="100" strokeWidth="1.25" />
        <circle cx="240" cy="150" r="90" strokeWidth=".75" opacity=".35" />
        {Array.from({ length: 60 }, (_, i) => i)
          .filter((i) => i !== 0)
          .map((i) => (
            <line
              key={i}
              x1="240"
              x2="240"
              y1="66"
              y2={i % 5 ? 70 : 78}
              strokeWidth={i % 5 ? 0.75 : 1.5}
              opacity={i % 5 ? 0.4 : 0.9}
              transform={`rotate(${i * 6} 240 150)`}
            />
          ))}
      </g>
      <circle cx="240" cy="73" r="4.5" fill="#D63B43" />
      <text x="240" y="168" textAnchor="middle" fontSize="52" fontWeight="500" fill="#1A1A1A" className="font-serif">
        {label}
      </text>
    </svg>
  )
}
