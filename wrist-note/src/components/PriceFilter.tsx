interface Props {
  options: { label: string; count: number }[]
  value: string
  onChange: (label: string) => void
}

export function PriceFilter({ options, value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="가격대 필터"
      className="sticky top-0 z-10 flex overflow-x-auto border-b border-line bg-grain px-2.5 [scrollbar-width:none] lg:-mx-2.5 [&::-webkit-scrollbar]:hidden"
    >
      {options.map(({ label, count }) => {
        const active = label === value
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={(e) => {
              onChange(label)
              e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
            }}
            className={`relative min-h-12 shrink-0 cursor-pointer px-2.5 text-[0.9375rem] whitespace-nowrap transition-colors -outline-offset-2 after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-red after:transition-opacity ${
              active ? 'font-semibold text-ink after:opacity-100' : 'text-muted after:opacity-0 hover:text-ink'
            }`}
          >
            {label}
            <span className="ml-1 text-xs font-normal text-muted tabular-nums">
              {count}
              <span className="sr-only">개</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
