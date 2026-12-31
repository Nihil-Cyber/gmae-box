type Props = { on: boolean; onToggle: () => void }

export function ReadingAidToggle({ on, onToggle }: Props) {
  return (
    <button type="button" className="aid-toggle" role="switch" aria-checked={on} onClick={onToggle}>
      <span>
        <strong>讀寫輔助模式</strong>
        <small>大啲字、疏啲行距、簡潔背景，自動讀出題目</small>
      </span>
      <span className="aid-state">{on ? '開咗' : '熄咗'}</span>
    </button>
  )
}
