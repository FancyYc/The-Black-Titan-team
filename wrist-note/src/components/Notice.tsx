import { DISCLOSURE, PRICE_NOTE } from '../data'

/** 시트가 화면 하단 고정 고지를 가리므로 시트 안에도 같은 고지를 둠 */
export function Notice() {
  return (
    <>
      <p className="text-center text-xs leading-[1.125rem] tracking-small text-balance">{DISCLOSURE}</p>
      <p className="mt-0.5 text-center text-[0.6875rem] leading-[1.125rem] tracking-small text-muted">{PRICE_NOTE}</p>
    </>
  )
}
