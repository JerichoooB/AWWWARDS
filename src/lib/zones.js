// The five depth zones of the open ocean and the animal featured in each.
// Depths are in metres. Facts are kept deliberately conservative.

export const MAX_DEPTH = 10935 // Challenger Deep, Mariana Trench

export const ZONES = [
  {
    id: 'sunlight',
    index: '01',
    name: 'Sunlight zone',
    sci: 'Epipelagic',
    from: 0,
    to: 200,
    theme: 'light',
    creature: 'Giant oceanic manta ray',
    latin: 'Mobula birostris',
    title: 'The *thinking* ray',
    body:
      'Up where sunlight still reaches, giant mantas glide on wings up to seven metres across. They carry one of the largest brains of any fish, and in a 2016 study they appeared to recognise themselves in a mirror.',
    fact: 'A manta has to keep swimming to breathe: only water flowing over its gills brings it enough oxygen.',
    hint: 'Scroll to follow it',
    hintTouch: 'Scroll to follow it',
    stats: [
      ['Light', '100% → 1%'],
      ['Temp', 'up to 30°C'],
      ['Pressure', '1–21 atm'],
    ],
  },
  {
    id: 'twilight',
    index: '02',
    name: 'Twilight zone',
    sci: 'Mesopelagic',
    from: 200,
    to: 1000,
    theme: 'dark',
    creature: 'Barreleye fish',
    latin: 'Macropinna microstoma',
    title: 'Eyes inside its *head*',
    body:
      "The barreleye's head is a clear, fluid-filled dome. Inside it, two glowing green eyes point upward to spot the shadows of prey against the last faint light, then swivel forward to watch it as it eats.",
    fact: 'The two dots on the front of its face look like eyes, but they are its nostrils.',
    hint: 'Move your cursor. It is watching.',
    hintTouch: 'Drag your finger. It is watching.',
    stats: [
      ['Light', 'under 1%'],
      ['Temp', '4–15°C'],
      ['Pressure', '21–101 atm'],
    ],
  },
  {
    id: 'midnight',
    index: '03',
    name: 'Midnight zone',
    sci: 'Bathypelagic',
    from: 1000,
    to: 4000,
    theme: 'dark',
    creature: 'Humpback anglerfish',
    latin: 'Melanocetus johnsonii',
    title: 'A light that *lies*',
    body:
      'No sunlight reaches this far down. The anglerfish dangles a lure that glows with bacteria. Anything curious enough to swim toward the light swims straight into a mouth that can swallow prey twice its size.',
    fact: 'In some anglerfish species, tiny males fuse to the female for life and share her blood supply.',
    hint: 'Your cursor is a torch',
    hintTouch: 'Drag your finger to aim the torch',
    stats: [
      ['Light', 'none'],
      ['Temp', '≈ 4°C'],
      ['Pressure', '101–401 atm'],
    ],
  },
  {
    id: 'abyss',
    index: '04',
    name: 'The abyss',
    sci: 'Abyssopelagic',
    from: 4000,
    to: 6000,
    theme: 'dark',
    creature: 'Dumbo octopus',
    latin: 'Grimpoteuthis sp.',
    title: 'Flying on *ears*',
    body:
      'Over the cold, flat abyssal plain, the dumbo octopus hovers by flapping two fins that look like ears. It swallows its prey whole, and it lives deeper than any other known octopus.',
    fact: 'One was filmed at 6,957 metres in the Java Trench, the deepest octopus ever seen.',
    hint: 'Hover to say hello',
    hintTouch: 'Tap to say hello',
    stats: [
      ['Light', 'none'],
      ['Temp', '2–3°C'],
      ['Pressure', '401–601 atm'],
    ],
  },
  {
    id: 'hadal',
    index: '05',
    name: 'The trenches',
    sci: 'Hadalpelagic',
    from: 6000,
    to: MAX_DEPTH,
    theme: 'dark',
    creature: 'Snailfish',
    latin: 'Pseudoliparis sp.',
    title: 'The deepest *fish*',
    body:
      "Here the pressure is like an elephant standing on your thumb, yet a small, soft snailfish thrives. It has no scales, a jelly-like body and bones that never fully harden, so there is little for the pressure to crush.",
    fact: 'In 2022 a snailfish was filmed at 8,336 metres in the Izu-Ogasawara Trench, the deepest fish ever recorded.',
    hint: 'Keep going. Almost at the bottom.',
    hintTouch: 'Keep going. Almost at the bottom.',
    stats: [
      ['Light', 'none'],
      ['Temp', '1–4°C'],
      ['Pressure', 'up to 1,100 atm'],
    ],
  },
]

export function zoneAt(depth) {
  for (const z of ZONES) if (depth < z.to) return z
  return ZONES[ZONES.length - 1]
}

const lerp = (a, b, t) => a + (b - a) * t

function piecewise(stops, x) {
  if (x <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    const [x1, y1] = stops[i]
    const [x0, y0] = stops[i - 1]
    if (x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0))
  }
  return stops[stops.length - 1][1]
}

// Background colour stops keyed by depth (sRGB).
const COLOR_STOPS = [
  [0, [227, 243, 241]],
  [60, [168, 216, 218]],
  [150, [92, 168, 186]],
  [260, [34, 112, 140]],
  [600, [15, 66, 98]],
  [1000, [8, 40, 66]],
  [2500, [5, 24, 44]],
  [4000, [4, 16, 32]],
  [6000, [3, 10, 22]],
  [MAX_DEPTH, [1, 4, 10]],
]

export function oceanColor(depth) {
  const d = Math.max(0, Math.min(MAX_DEPTH, depth))
  for (let i = 1; i < COLOR_STOPS.length; i++) {
    const [d1, c1] = COLOR_STOPS[i]
    const [d0, c0] = COLOR_STOPS[i - 1]
    if (d <= d1) {
      const t = (d - d0) / (d1 - d0)
      return c0.map((v, k) => Math.round(lerp(v, c1[k], t)))
    }
  }
  return COLOR_STOPS[COLOR_STOPS.length - 1][1]
}

export const pressureAtm = (d) => 1 + d / 10.06
export const lightPct = (d) => 100 * Math.exp(-0.023 * d)
export const tempC = (d) =>
  piecewise(
    [
      [0, 24],
      [200, 15],
      [1000, 5],
      [4000, 2.6],
      [6000, 1.6],
      [MAX_DEPTH, 2.4],
    ],
    d,
  )
