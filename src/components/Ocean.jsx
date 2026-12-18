// The fixed "water" behind everything. Its colour is driven by the depth
// (see lib/scroll.js); sunlight, god rays and caustics fade out as you sink.
export default function Ocean() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean__sun" />
      <div className="ocean__rays">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} style={{ '--i': i }} />
        ))}
      </div>
      <svg className="ocean__caustics" width="100%" height="100%">
        <filter id="caustic-filter" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4">
            <animate attributeName="baseFrequency" dur="18s" values="0.012 0.02;0.016 0.026;0.012 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -14 7.2"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#caustic-filter)" />
      </svg>
      <div className="ocean__twilight" />
      <div className="grain" />
    </div>
  )
}
