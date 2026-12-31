import type { ReactNode } from 'react'
import { epId, type Episode } from '../data'
import { readSize } from '../size'
import { BottomSheet } from './BottomSheet'
import { Notice } from './Notice'

interface Props {
  episodes: Episode[]
  onPick: (e: Episode) => void
  onClosed: () => void
}

/** 고른 시계를 같은 축척의 윤곽과 같은 항목끼리 나란히 놓는 비교표 */
export function CompareSheet({ episodes, onPick, onClosed }: Props) {
  const cols = episodes.length
  const labels = [...new Set(episodes.flatMap((e) => e.specs.map((s) => s.label)))]
  const spec = (e: Episode, label: string) => e.specs.find((s) => s.label === label)?.value || '미표기'

  return (
    <BottomSheet
      wide
      labelledBy="compare-title"
      onClosed={onClosed}
      header={
        <h2 id="compare-title" tabIndex={-1} className="font-serif text-[1.5625rem] leading-[1.35] tracking-display outline-none">
          나란히 비교
        </h2>
      }
      footer={<Notice />}
    >
      <table className="w-full table-fixed border-collapse text-left text-sm leading-snug">
        <thead>
          <tr>
            {episodes.map((e) => {
              const size = readSize(e)
              return (
                <th key={e.slug} scope="col" className="pr-2 pb-3 align-bottom font-normal last:pr-0">
                  <div className="[container-type:inline-size]">
                    {size && (
                      <div
                        aria-hidden="true"
                        className="max-w-full bg-ink [--mm:min(calc(100cqw/46),0.21rem)]"
                        style={{
                          width: `calc(var(--mm) * ${size.width})`,
                          height: `calc(var(--mm) * ${size.height})`,
                          borderRadius: size.round ? '50%' : 'calc(var(--mm) * 5)',
                        }}
                      />
                    )}
                  </div>
                  <span className="mt-3 block text-xs tracking-small text-muted">
                    <span className="font-serif text-ink">EP.{epId(e.ep)}</span> · {e.keyword}
                  </span>
                  <span className="mt-0.5 block text-lg font-medium tracking-figure">{e.priceLabel}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        {labels.map((label) => {
          const values = episodes.map((e) => spec(e, label))
          return (
            <Row key={label} label={label} cols={cols} same={new Set(values).size === 1}>
              {values.map((v, i) => (
                <td key={episodes[i].slug} className={`pr-2 pb-2.5 align-top last:pr-0 ${v === '미표기' ? 'text-muted' : ''}`}>
                  {v}
                </td>
              ))}
            </Row>
          )
        })}
        <Row label="솔직한 약점" cols={cols}>
          {episodes.map((e) => (
            <td key={e.slug} className="space-y-1.5 pr-2 pb-3 align-top last:pr-0">
              {e.cons.map((c) => (
                <p key={c}>{c}</p>
              ))}
            </td>
          ))}
        </Row>
        <tfoot>
          <tr>
            {episodes.map((e) => (
              <td key={e.slug} className="pr-2 last:pr-0">
                <button
                  type="button"
                  aria-label={`${e.keyword} 자세히 보기`}
                  onClick={() => onPick(e)}
                  className="min-h-11 w-full cursor-pointer rounded-[2px] border border-ink px-1 font-medium transition-colors hover:bg-ink hover:text-card"
                >
                  자세히 보기
                </button>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </BottomSheet>
  )
}

/** 값이 전부 같은 항목은 흐리게 눌러 차이만 눈에 들어오게 함 */
function Row({ label, cols, same, children }: { label: string; cols: number; same?: boolean; children: ReactNode }) {
  return (
    <tbody className="border-t border-line">
      <tr>
        <th scope="rowgroup" colSpan={cols} className="pt-2.5 pb-0.5 text-xs font-normal tracking-small text-muted">
          {label}
        </th>
      </tr>
      <tr className={same ? 'text-muted' : ''}>{children}</tr>
    </tbody>
  )
}
