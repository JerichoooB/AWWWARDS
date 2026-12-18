# Tidal: A Year of the Ocean

An eleven-kilometre scroll from the sunlit surface to the bottom of the
Mariana Trench. Each depth zone features the strangest animal living there,
drawn and animated by hand in SVG.

| Zone | Depth | Animal | Interaction |
| --- | --- | --- | --- |
| Sunlight | 0–200 m | Giant oceanic manta ray | Glides across the screen as you scroll, wings flapping |
| Twilight | 200–1,000 m | Barreleye fish | Its glowing tube eyes follow your cursor inside its clear head |
| Midnight | 1,000–4,000 m | Humpback anglerfish | Hidden in the dark: your cursor is a torch |
| Abyss | 4,000–6,000 m | Dumbo octopus | Flaps its ear fins; hover or tap and it does a flip |
| Trenches | 6,000–10,935 m | Snailfish | Translucent body with organs showing through |

Running through the whole page:

- A WebGL water surface on the opening screen. Your cursor makes ripples, and
  scrolling dives you under, with a burst of bubbles
- Each deep zone opens with a band showing the depth counting live, while a
  passing animal crosses the screen: a giant squid, an Atolla jellyfish, a
  siphonophore, and marine snow in the trenches
- Torch mode below 600 m: the page dims except around your cursor. Five
  animals are hidden in the dark: vampire squid, gulper eel, sea pig, tripod
  fish and a hadal amphipod. Find them all
- Depth milestones on the gauge: the deepest scuba dive, the deepest mammal
  dive, the average ocean depth, the Titanic, and Everest upside down
- The manta leans toward your cursor, the snailfish shies away from it, and
  amphipods on the trench floor scatter
- Sound you can turn on after the loader: whale song in the twilight zone,
  sonar pings, and pressure creaks in the trenches
- Share buttons and deep links (`/#abyss` lands in the abyss), real-footage
  links, a sources and credits page, and a social preview image

- A live depth gauge with pressure, light and temperature
- The water darkens as you descend; sunlight, god rays and caustics fade out
- A particle layer: bubbles near the surface, marine snow lower down, and
  bioluminescent sparks in the deep that flare when your cursor passes
- A generated ambient soundscape (no audio files) that gets darker with depth
- Loader, custom cursor, zone menu, smooth scrolling, and a fast
  "Surface again" ascent at the end
- Layouts for phones, touch-specific hints, and support for reduced motion

## Stack

React 19, Vite, GSAP with ScrollTrigger, and Lenis for smooth scrolling.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run build` writes a static site to `dist/`.

## Layout

- `src/lib/zones.js`: zone data, facts, and the depth-to-colour, pressure and temperature maths
- `src/lib/scroll.js`: Lenis and the per-frame depth calculation
- `src/components/`: page sections and UI (hero, chapters, gauge, particles, cursor, nav)
- `src/creatures/`: one component per animal
- `design/`: the original static draft, screenshots, and a preview video
