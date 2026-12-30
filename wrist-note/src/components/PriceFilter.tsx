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
      className="bg-grain sticky top-0 z-10 flex justify-between overflow-x-auto border-b border-line px-2.5 min-[375px]:px-2 [scrollbar-width:none] lg:-mx-2 lg:justify-start lg:gap-4 [&::-webkit-scrollbar]:hidden"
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
            className={`relative min-h-11 min-w-11 shrink-0 cursor-pointer px-1.5 text-[0.8125rem] whitespace-nowrap min-[375px]:px-2 transition-colors -outline-offset-2 after:absolute after:inset-x-1.5 min-[375px]:after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-red after:transition-opacity lg:text-[0.9375rem] ${
              active ? 'font-medium text-ink after:opacity-100' : 'text-muted after:opacity-0 hover:text-ink'
            }`}
          >
            {label}
            <span className="ml-0.5 text-[0.6875rem] font-normal tracking-small text-muted tabular-nums">
              {count}
              <span className="sr-only">개</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
