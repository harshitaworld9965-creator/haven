import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { APPS as ALL_APPS } from './apps'

const APPS = ALL_APPS.filter((app) => !app.hidden)
import Clock, { useNow } from './Clock'

function greeting(d) {
  const h = d.getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 17) return 'Good afternoon'
  if (h >= 17 && h < 22) return 'Good evening'
  return 'Still up'
}

export default function App() {
  const [leaving, setLeaving] = useState(null)
  const [paths, setPaths] = useState([])
  const homeRef = useRef(null)
  const hubRef = useRef(null)
  const cardRefs = useRef([])
  const now = useNow()
  const date = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  // Draw a soft curved line from "My apps" to each card. Re-drawn when the screen size changes.
  useLayoutEffect(() => {
    const draw = () => {
      const home = homeRef.current, hub = hubRef.current
      if (!home || !hub || getComputedStyle(hub).display === 'none') return setPaths([])
      const o = home.getBoundingClientRect()
      const h = hub.getBoundingClientRect()
      const px = h.left + h.width / 2 - o.left
      const py = h.top + h.height / 2 - o.top
      setPaths(
        cardRefs.current.map((card) => {
          if (!card) return ''
          const r = card.getBoundingClientRect()
          const ax = Math.min(Math.max(px, r.left - o.left), r.right - o.left)
          const ay = Math.min(Math.max(py, r.top - o.top), r.bottom - o.top)
          const mx = px + (ax - px) * 0.5
          return Math.abs(ax - px) < 4
            ? `M ${px} ${py} L ${ax} ${ay}`
            : `M ${px} ${py} C ${mx} ${py}, ${mx} ${ay}, ${ax} ${ay}`
        })
      )
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(homeRef.current)
    window.addEventListener('resize', draw)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', draw)
    }
  }, [])

  // Coming back with the browser's back button: undo the fade.
  useEffect(() => {
    const show = () => setLeaving(null)
    window.addEventListener('pageshow', show)
    return () => window.removeEventListener('pageshow', show)
  }, [])

  function open(e, app) {
    if (e.metaKey || e.ctrlKey) return
    e.preventDefault()
    setLeaving(app.id)
    setTimeout(() => (window.location.href = app.url), 380)
  }

  return (
    <main ref={homeRef} className={`home ${leaving ? 'is-leaving' : ''}`} data-count={APPS.length}>
      <svg className="lines" aria-hidden="true">
        {paths.map((d, i) => d && <path key={i} d={d} pathLength="1" style={{ '--i': i }} />)}
      </svg>

      <header className="head">
        <p className="date">{date}</p>
        <Clock now={now} />
        <h1 className="hello">
          {greeting(now)}, <span className="name-mark">Harshita.</span>
        </h1>
        <p className="hub" ref={hubRef}>
          <span aria-hidden="true">+</span> My apps
        </p>
      </header>

      {APPS.map((app, i) => (
        <a
          key={app.id}
          href={app.url}
          ref={(el) => (cardRefs.current[i] = el)}
          onClick={(e) => open(e, app)}
          className={`card card-${i} ${leaving === app.id ? 'is-picked' : ''}`}
          style={{ '--tint': app.tint, '--i': i }}
        >
          <span className={`pic pic-${app.id}`}>
            <img src={app.character} alt="" draggable="false" />
          </span>
          <span className="text">
            <span className="title">{app.name}</span>
            <span className="blurb">{app.blurb}</span>
          </span>
          <span className="arrow" aria-hidden="true">↗</span>
        </a>
      ))}
    </main>
  )
}
