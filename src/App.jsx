import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { startScroll, scroller } from './lib/scroll'
import { ZONES } from './lib/zones'
import Ocean from './components/Ocean'
import Particles from './components/Particles'
import Loader from './components/Loader'
import Nav from './components/Nav'
import DepthGauge from './components/DepthGauge'
import Cursor from './components/Cursor'
import Hero from './components/Hero'
import Chapter from './components/Chapter'
import Trench from './components/Trench'
import Manta from './creatures/Manta'
import Barreleye from './creatures/Barreleye'
import Anglerfish from './creatures/Anglerfish'
import Dumbo from './creatures/Dumbo'
import Snailfish from './creatures/Snailfish'

const CREATURES = {
  sunlight: Manta,
  twilight: Barreleye,
  midnight: Anglerfish,
  abyss: Dumbo,
  hadal: Snailfish,
}

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    return startScroll()
  }, [])

  // Hold the page still while the loader plays.
  useEffect(() => {
    if (ready) {
      document.body.classList.remove('is-loading')
      scroller.lenis?.start()
      ScrollTrigger.refresh()
    } else {
      document.body.classList.add('is-loading')
      scroller.lenis?.stop()
    }
  }, [ready])

  return (
    <>
      <Ocean />
      <Particles />
      <Loader onDone={() => setReady(true)} />
      <Cursor />
      <Nav />
      <DepthGauge />
      <main>
        <Hero ready={ready} />
        {ZONES.map((z, i) => (
          <Chapter key={z.id} zone={z} flip={i % 2 === 1} Creature={CREATURES[z.id]} />
        ))}
        <Trench />
      </main>
    </>
  )
}
