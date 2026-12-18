// Splits a title into words wrapped in masks so each can slide up into view.
// Words between *asterisks* are set in italic.
export default function SplitTitle({ text, as: Tag = 'h2', className = '', breaks = [] }) {
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean)
  const words = []
  parts.forEach((p) => {
    const em = p.startsWith('*')
    p.replace(/\*/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w) => words.push({ w, em }))
  })
  return (
    <Tag className={`split ${className}`} aria-label={text.replace(/\*/g, '')}>
      {words.map(({ w, em }, i) => (
        <span key={i} aria-hidden="true">
          <span className="w">
            <span className="w__i">{em ? <em>{w}</em> : w}</span>
          </span>
          {breaks.includes(i) ? <br /> : ' '}
        </span>
      ))}
    </Tag>
  )
}
