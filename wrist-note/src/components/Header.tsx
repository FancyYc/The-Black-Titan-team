import { DialMark } from './Dial'

export const INSTAGRAM_URL = 'https://www.instagram.com/wrist.note.kr'

const LINKS = [
  { name: 'Instagram', href: INSTAGRAM_URL },
  { name: 'YouTube', href: 'https://www.youtube.com/@wrist.note.kr' },
  { name: 'Threads', href: 'https://www.threads.com/@wrist.note.kr' },
]

export function Header() {
  return (
    <header className="px-4 pt-2.5 lg:flex lg:items-end lg:justify-between lg:px-0 lg:pt-14 lg:pb-4">
      <div>
        <div className="flex items-center gap-2">
          <DialMark className="-ml-1 size-10 shrink-0 lg:size-12" />
          <h1 className="font-serif text-[1.6875rem] leading-none tracking-display lg:text-[2.625rem]">손목의기록</h1>
          <p className="mt-1 text-[0.8125rem] tracking-small text-muted lg:mt-2 lg:text-sm">@wrist.note.kr</p>
        </div>
        <p className="mt-1.5 text-[0.9375rem] lg:mt-3 lg:text-base">비싼 명품 말고, 돈값 하는 시계들</p>
      </div>
      <nav aria-label="SNS" className="flex gap-5">
        {LINKS.map((l) => (
          <a
            key={l.name}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[0.8125rem] tracking-small text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {l.name}
          </a>
        ))}
      </nav>
    </header>
  )
}
