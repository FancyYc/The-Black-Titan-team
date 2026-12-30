import type { Episode } from './data'

export interface CaseSize {
  width: number
  height: number
  thickness?: number
  round: boolean
  caseText: string
  thicknessText?: string
}

export const SIZE_LABELS = ['케이스', '두께']

const numbers = (s = '') => (s.match(/\d+(\.\d+)?/g) ?? []).map(Number)

/**
 * specs 의 "케이스"·"두께" 문자열에서 실측 비율을 읽는다
 * "37mm" 는 원형, "38.2 × 35.2mm" 는 세로 × 가로 사각 케이스로 본다
 */
export function readSize(e: Episode): CaseSize | null {
  const find = (label: string) => e.specs.find((s) => s.label === label)?.value
  const caseText = find('케이스')
  const thicknessText = find('두께')
  const [height, width] = numbers(caseText)
  if (!caseText || !height) return null
  return {
    height,
    width: width ?? height,
    round: width === undefined,
    thickness: numbers(thicknessText).at(-1),
    caseText,
    thicknessText,
  }
}
