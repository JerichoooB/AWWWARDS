// Animals that drift through the opening band of each deep zone.
// Each is drawn wide so it can travel across the whole screen.
export const PASSER_CAPTIONS = {
  squid: 'Passing: a giant squid. With its tentacles it can reach about 12 metres.',
  jelly: 'Passing: an Atolla jellyfish. When attacked, it flashes a ring of blue light like a burglar alarm.',
  siphonophore: 'Passing: a siphonophore, a colony of many tiny animals living as one long body.',
  snow: 'Marine snow: flakes of dead plankton and waste that can take weeks to sink this far.',
}

function Squid() {
  return (
    <svg viewBox="0 0 900 240" className="passer__art passer__art--squid" aria-hidden="true">
      <defs>
        <linearGradient id="squid-skin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a2a2a" />
          <stop offset="1" stopColor="#c0584a" />
        </linearGradient>
      </defs>
      {/* Mantle and fins */}
      <path d="M560 120 C 640 84 760 86 860 112 C 880 118 880 124 860 128 C 760 154 640 156 560 120 Z" fill="url(#squid-skin)" opacity=".9" />
      <path d="M820 104 C 850 80 880 90 892 118 C 880 146 850 156 820 134 Z" fill="#a8473e" opacity=".85" />
      <circle cx="585" cy="116" r="14" fill="#f5f0dc" />
      <circle cx="582" cy="116" r="8" fill="#151010" />
      {/* Arms */}
      {[-24, -14, -6, 2, 10, 18, 26].map((o, i) => (
        <path
          key={i}
          className="squid__arm"
          d={`M565 ${120 + o * 0.3} C 480 ${120 + o * 1.2} 420 ${120 + o * 2.2} 340 ${120 + o * 2.6}`}
          fill="none"
          stroke="#b14e44"
          strokeWidth={5 - Math.abs(o) / 10}
          strokeLinecap="round"
          opacity=".85"
        />
      ))}
      {/* The two long feeding tentacles with clubs */}
      <path className="squid__tentacle" d="M565 118 C 420 90 260 140 120 100 C 80 90 40 96 10 110" fill="none" stroke="#c0584a" strokeWidth="3" strokeLinecap="round" />
      <path className="squid__tentacle" d="M565 124 C 430 150 280 110 140 146 C 100 156 50 150 18 140" fill="none" stroke="#c0584a" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="22" cy="108" rx="20" ry="7" fill="#c0584a" />
      <ellipse cx="30" cy="142" rx="20" ry="7" fill="#c0584a" />
    </svg>
  )
}

function Jelly() {
  return (
    <svg viewBox="0 0 300 360" className="passer__art passer__art--jelly" aria-hidden="true">
      <defs>
        <radialGradient id="jelly-bell" cx="50%" cy="35%">
          <stop offset="0" stopColor="#b8e6ff" stopOpacity=".95" />
          <stop offset=".55" stopColor="#4d8dff" stopOpacity=".55" />
          <stop offset="1" stopColor="#2141c8" stopOpacity=".1" />
        </radialGradient>
        <filter id="jelly-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <ellipse cx="150" cy="100" rx="120" ry="80" fill="#4d8dff" opacity=".35" filter="url(#jelly-glow)" className="jelly__flash" />
      <g className="jelly__bell">
        <path d="M60 110 C 60 30 240 30 240 110 C 210 100 190 118 150 110 C 110 118 90 100 60 110 Z" fill="url(#jelly-bell)" stroke="#bfe9ff" strokeWidth="1.2" />
        {[80, 110, 150, 190, 220].map((x) => (
          <circle key={x} cx={x} cy={x === 150 ? 112 : 106} r="4" fill="#d6f2ff" />
        ))}
      </g>
      {[80, 105, 130, 155, 180, 205, 225].map((x, i) => (
        <path
          key={x}
          className="jelly__tentacle"
          d={`M${x} 112 C ${x + (i % 2 ? 16 : -16)} 190 ${x + (i % 2 ? -18 : 18)} 260 ${x + (i % 2 ? 6 : -6)} 350`}
          fill="none"
          stroke="#9fd8ff"
          strokeWidth="1"
          opacity=".7"
        />
      ))}
    </svg>
  )
}

function Siphonophore() {
  const n = 46
  const pts = Array.from({ length: n }, (_, i) => {
    const x = 20 + i * 26
    const y = 120 + Math.sin(i * 0.38) * 46
    return [x, y]
  })
  return (
    <svg viewBox="0 0 1240 240" className="passer__art passer__art--siph" aria-hidden="true">
      <defs>
        <radialGradient id="siph-dot">
          <stop offset="0" stopColor="#fff2c8" />
          <stop offset=".4" stopColor="#ffb85a" stopOpacity=".8" />
          <stop offset="1" stopColor="#ff7a3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={`M${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke="#ffcf8a" strokeOpacity=".35" strokeWidth="1.2" />
      {pts.map(([x, y], i) => (
        <g key={i} className="siph__node" style={{ '--d': `${i * 0.06}s` }}>
          <circle cx={x} cy={y} r={i % 3 === 0 ? 11 : 7} fill="url(#siph-dot)" />
          {i % 2 === 0 && <path d={`M${x} ${y} q 6 30 -4 60`} stroke="#ffcf8a" strokeOpacity=".25" fill="none" />}
        </g>
      ))}
    </svg>
  )
}

function Snow() {
  return (
    <div className="passer__snow" aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${-((i * 1.7) % 12)}s`,
            animationDuration: `${9 + (i % 7)}s`,
            width: `${2 + (i % 4)}px`,
            height: `${2 + (i % 4)}px`,
            opacity: 0.25 + (i % 5) * 0.12,
          }}
        />
      ))}
    </div>
  )
}

const ART = { squid: Squid, jelly: Jelly, siphonophore: Siphonophore, snow: Snow }

export default function Passer({ kind }) {
  const Art = ART[kind]
  return (
    <div className={`passer passer--${kind}`}>
      <Art />
    </div>
  )
}
