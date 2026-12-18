import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { startScroll, scroller, scrollToTarget } from './lib/scroll'
import { showToast } from './lib/store'
import WaterSurface from './components/WaterSurface'
import Torch from './components/Torch'
import Toast from './components/Toast'
import Sources from './components/Sources'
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
  const [sources, setSources] = useState(false)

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
      // Shared links like /#abyss land in that zone.
      const id = location.hash.slice(1)
      const deep = id && ZONES.some((z) => z.id === id)
      if (deep) setTimeout(() => scrollToTarget(`#${id}`, { duration: 2.5 }), 300)
      // Invite the visitor to turn the sound on.
      const t = setTimeout(
        () =>
          showToast(
            { kind: 'sound', title: 'Tidal is best with sound', body: 'Whale song, sonar and the groan of the deep, all generated live.' },
            12000,
          ),
        deep ? 3200 : 1600,
      )
      return () => clearTimeout(t)
    } else {
      document.body.classList.add('is-loading')
      scroller.lenis?.stop()
    }
  }, [ready])

  return (
    <>
      <Ocean />
      <WaterSurface />
      <Particles />
      <Loader onDone={() => setReady(true)} />
      <Cursor />
      <Nav onSources={() => setSources(true)} />
      <DepthGauge />
      <Torch />
      <Toast />
      <Sources open={sources} onClose={() => setSources(false)} />
      <main>
        <Hero ready={ready} />
        {ZONES.map((z, i) => (
          <Chapter key={z.id} zone={z} flip={i % 2 === 1} Creature={CREATURES[z.id]} />
        ))}
        <Trench onSources={() => setSources(true)} />
      </main>
    </>
  )
}
