/** "A · B" 제목은 줄이 넘칠 때 단어 중간이 아니라 가운뎃점 뒤에서 바뀌게 함 */
export function Title({ text }: { text: string }) {
  const parts = text.split(' · ')
  return parts.map((part, i) => (
    <span key={i}>
      <span className="inline-block">
        {part}
        {i < parts.length - 1 && ' ·'}
      </span>{' '}
    </span>
  ))
}
