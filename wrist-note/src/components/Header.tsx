import { DialMark } from './Dial'

export const INSTAGRAM_URL = 'https://www.instagram.com/wrist.note.kr'

const LINKS = [
  { name: 'Instagram', href: INSTAGRAM_URL },
  { name: 'YouTube', href: 'https://www.youtube.com/@wrist.note.kr' },
  { name: 'Threads', href: 'https://www.threads.com/@wrist.note.kr' },
]

export function Header() {
  return (
    <header className="px-5 pt-8 lg:sticky lg:top-0 lg:self-start lg:px-0 lg:pt-20">
      <div className="flex items-center gap-3.5 lg:flex-col lg:items-start lg:gap-6">
        <DialMark className="-ml-1 size-14 shrink-0 lg:-ml-2 lg:size-20" />
        <div>
          <h1 className="font-serif text-[1.75rem] leading-tight font-bold tracking-tight lg:text-4xl">손목의기록</h1>
          <p className="mt-0.5 text-sm text-muted lg:mt-1.5">@wrist.note.kr</p>
        </div>
      </div>
      <p className="mt-5 text-[1.0625rem] leading-relaxed">비싼 명품 말고, 돈값 하는 시계들</p>
      <nav aria-label="SNS" className="mt-1 flex gap-5 lg:mt-3">
        {LINKS.map((l) => (
          <a
            key={l.name}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {l.name}
          </a>
        ))}
      </nav>
    </header>
  )
}
