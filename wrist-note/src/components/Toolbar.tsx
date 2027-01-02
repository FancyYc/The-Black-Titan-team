import { SORTS, type SortKey } from '../data'

interface Props {
  query: string
  onQuery: (q: string) => void
  sort: SortKey
  onSort: (s: SortKey) => void
}

/** 입력 글자를 16px 로 두어 iOS 에서 포커스 때 화면이 확대되지 않게 함 */
export function Toolbar({ query, onQuery, sort, onSort }: Props) {
  return (
    <form
      role="search"
      onSubmit={(ev) => {
        ev.preventDefault()
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      }}
      className="flex items-center gap-2 px-4 lg:justify-between lg:px-0"
    >
      <input
        id="watch-search"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="시계 검색"
        placeholder="브랜드, 무브먼트"
        value={query}
        onChange={(ev) => onQuery(ev.target.value)}
        className="h-11 min-w-0 grow rounded-[2px] border border-line bg-card px-3 text-base -outline-offset-2 placeholder:text-muted lg:max-w-[360px]"
      />
      <div className="relative shrink-0">
        <select
          id="watch-sort"
          aria-label="정렬"
          value={sort}
          onChange={(ev) => onSort(ev.target.value as SortKey)}
          className="h-11 cursor-pointer appearance-none rounded-[2px] bg-transparent pr-5 pl-2 text-base text-ink"
        >
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 10 6"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-1 w-2.5 -translate-y-1/2"
          fill="none"
          stroke="currentColor"
        >
          <path d="m1 1 4 4 4-4" />
        </svg>
      </div>
    </form>
  )
}
