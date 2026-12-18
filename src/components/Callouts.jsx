// Scientific-illustration style labels laid over a creature.
// Each item points at a spot given in the creature's SVG coordinates
// (`at`), converted to percentages of the viewBox `vb` = [x, y, w, h].
export default function Callouts({ items, vb }) {
  return (
    <div className="callouts" aria-hidden="true">
      {items.map((c) => {
        const x = ((c.at[0] - vb[0]) / vb[2]) * 100
        const y = ((c.at[1] - vb[1]) / vb[3]) * 100
        return (
          <div
            key={c.label}
            className={`callout callout--${c.side || 'right'}`}
            style={{ left: `${x}%`, top: `${y}%`, '--len': `${c.len || 60}px` }}
          >
            <span className="callout__dot" />
            <span className="callout__line" />
            <span className="callout__label">{c.label}</span>
          </div>
        )
      })}
    </div>
  )
}
