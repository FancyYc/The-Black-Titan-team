export function HeartIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 18"
      aria-hidden="true"
      className={`${className ?? ''} ${filled ? 'fill-red stroke-red' : 'fill-none stroke-current'}`}
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <path d="M10 16.6 2.5 9.3A4.5 4.5 0 0 1 2.6 2.8a4.6 4.6 0 0 1 6.4 0l1 1 1-1a4.6 4.6 0 0 1 6.4 0 4.5 4.5 0 0 1 .1 6.5Z" />
    </svg>
  )
}
