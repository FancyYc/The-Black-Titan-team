import type { ReactNode } from 'react'
import type { CaseSize } from '../size'

const COIN_MM = 26.5

const mm = (n: number) => `calc(var(--mm) * ${n})`

/** 500원 동전, 케이스 정면, 케이스 옆면을 같은 축척으로 나란히 */
export function SizeCompare({ size }: { size: CaseSize }) {
  return (
    <div className="[container-type:inline-size]">
      <div className="flex items-end justify-between gap-3 [--mm:calc(100cqw/112)]">
        <Item name="500원 동전" value={`${COIN_MM}mm`}>
          <div className="rounded-full bg-line" style={{ width: mm(COIN_MM), height: mm(COIN_MM) }} />
        </Item>
        <Item name="케이스" value={size.caseText}>
          <div
            className="bg-ink"
            style={{ width: mm(size.width), height: mm(size.height), borderRadius: size.round ? '50%' : mm(5) }}
          />
        </Item>
        {size.thickness && size.thicknessText && (
          <Item name="두께" value={size.thicknessText}>
            <div className="bg-ink" style={{ width: mm(size.thickness), height: mm(size.height), borderRadius: mm(2.5) }} />
          </Item>
        )}
      </div>
    </div>
  )
}

function Item({ name, value, children }: { name: string; value: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center">
      <div aria-hidden="true">{children}</div>
      <p className="mt-2.5 text-center leading-snug whitespace-nowrap">
        <span className="block text-xs tracking-small text-muted">{name}</span>
        {value}
      </p>
    </div>
  )
}
