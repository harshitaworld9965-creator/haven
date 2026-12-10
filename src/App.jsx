import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { APPS } from './apps'

const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function greeting(d = new Date()) {
  const h = d.getHours()
  if (h >= 5 && h < 12) return ['Good', 'morning']
  if (h >= 12 && h < 17) return ['Good', 'afternoon']
  if (h >= 17 && h < 22) return ['Good', 'evening']
  return ['Still', 'up']
}

export default function App() {
  const last = APPS.length - 1
  const [active, setActive] = useState(0)
  const [note, setNote] = useState('')
  const state = useRef({ pos: 0 })
  const cards = useRef([])
  const scenes = useRef([])
  const titleRef = useRef(null)
  const blurbRef = useRef(null)
  const stageRef = useRef(null)
  const drag = useRef(null)
  const opening = useRef(false)
  const gap = useRef(240)

  // Place every card and scene from the current position (can be between apps while dragging).
  const render = useCallback(() => {
    const p = state.current.pos
    cards.current.forEach((el, i) => {
      if (!el) return
      const d = i - p
      const ad = Math.min(Math.abs(d), 3)
      el.style.transform = `translate3d(${d * gap.current}px, ${ad * 18}px, 0) rotateY(${-d * 18}deg) scale(${1 - ad * 0.16})`
      el.style.opacity = String(1 - ad * 0.3)
      el.style.zIndex = String(20 - Math.round(ad * 4))
      el.style.filter = `brightness(${1 - ad * 0.25})`
    })
    scenes.current.forEach((el, i) => {
      if (!el) return
      const d = i - p
      el.style.opacity = String(clamp(1 - Math.abs(d), 0, 1))
      el.style.transform = `translate3d(${-d * 60}px, 0, 0)`
    })
  }, [])

  const goTo = useCallback(
    (i, velocityBoost = false) => {
      const target = clamp(Math.round(i), 0, last)
      gsap.to(state.current, {
        pos: target,
        duration: reduceMotion ? 0.01 : velocityBoost ? 1.1 : 0.9,
        ease: 'expo.out',
        onUpdate: render,
        overwrite: true,
      })
      setActive(target)
    },
    [last, render]
  )

  // Size of the gap between cards follows the screen size.
  useEffect(() => {
    const resize = () => {
      const w = cards.current[0]?.offsetWidth || 300
      gap.current = w * 0.8
      render()
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [render])

  // Opening shot: fade in from black, cards rise in one by one.
  useEffect(() => {
    if (reduceMotion) return
    const tl = gsap.timeline()
    tl.from('.curtain', { opacity: 1, duration: 1.4, ease: 'power2.out' })
      .from('.top > *, .count', { y: 20, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out' }, 0.3)
      .from('.card', { y: 120, opacity: 0, stagger: 0.07, duration: 1.2, ease: 'expo.out', clearProps: 'opacity' }, 0.4)
    return () => tl.kill()
  }, [])

  // Title rises in letter by letter whenever a new app lands in the centre.
  useEffect(() => {
    if (!titleRef.current) return
    const chars = titleRef.current.querySelectorAll('.ch')
    if (reduceMotion) return
    gsap.fromTo(chars, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.035, duration: 1, ease: 'expo.out', overwrite: true })
    gsap.fromTo(blurbRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay: 0.25, ease: 'expo.out', overwrite: true })
  }, [active])

  // Keyboard and mouse wheel
  useEffect(() => {
    let lock = false
    const key = (e) => {
      if (e.key === 'ArrowRight') goTo(active + 1)
      if (e.key === 'ArrowLeft') goTo(active - 1)
      if (e.key === 'Enter' && document.activeElement === document.body) open(active)
    }
    const wheel = (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (lock || Math.abs(delta) < 25) return
      lock = true
      goTo(active + (delta > 0 ? 1 : -1))
      setTimeout(() => (lock = false), 650)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('wheel', wheel)
    }
  })

  // Dragging with a flick: the faster you swipe, the further it travels before settling.
  function onDown(e) {
    if (opening.current) return
    gsap.killTweensOf(state.current)
    drag.current = { x: e.clientX, pos: state.current.pos, samples: [{ x: e.clientX, t: performance.now() }], moved: 0 }
  }
  function onMove(e) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    d.moved = Math.max(d.moved, Math.abs(dx))
    let p = d.pos - dx / gap.current
    if (p < 0) p *= 0.35
    if (p > last) p = last + (p - last) * 0.35
    state.current.pos = p
    d.samples.push({ x: e.clientX, t: performance.now() })
    if (d.samples.length > 5) d.samples.shift()
    render()
  }
  function onUp() {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved < 6) {
      goTo(Math.round(state.current.pos))
      return
    }
    const a = d.samples[0]
    const b = d.samples[d.samples.length - 1]
    const v = (b.x - a.x) / Math.max(1, b.t - a.t) // px per ms
    const throwItems = (-v * 260) / gap.current
    goTo(state.current.pos + throwItems, Math.abs(throwItems) > 0.6)
    d.wasDrag = true
    lastDrag.current = performance.now()
  }
  const lastDrag = useRef(0)

  function onCardClick(i) {
    if (performance.now() - lastDrag.current < 250) return
    if (i === active) open(i)
    else goTo(i)
  }

  // Open: the centre card grows to fill the screen, then the app loads.
  function open(i) {
    const app = APPS[i]
    if (!app.url) {
      setNote(`Add ${app.name}'s link in src/apps.js to open it from here.`)
      setTimeout(() => setNote(''), 3500)
      return
    }
    if (opening.current) return
    opening.current = true
    const card = cards.current[i]
    const r = card.getBoundingClientRect()
    const layer = document.createElement('div')
    layer.className = 'expand'
    layer.style.backgroundImage = `url(${app.image})`
    Object.assign(layer.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })
    document.body.appendChild(layer)
    const go = () => {
      window.location.href = app.url
    }
    if (reduceMotion) return go()
    gsap.to('.ui', { opacity: 0, duration: 0.4 })
    gsap.to(layer, {
      left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0,
      duration: 1, ease: 'expo.inOut',
      onComplete: () => gsap.to(layer, { opacity: 0.0, duration: 0.01, onComplete: go }),
    })
  }

  // Coming back with the browser's back button: reset the open animation.
  useEffect(() => {
    const show = () => {
      opening.current = false
      document.querySelectorAll('.expand').forEach((el) => el.remove())
      gsap.set('.ui', { opacity: 1 })
    }
    window.addEventListener('pageshow', show)
    return () => window.removeEventListener('pageshow', show)
  }, [])

  const app = APPS[active]
  const [g1, g2] = greeting()
  const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div
      className="stage"
      ref={stageRef}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
    >
      <div className="scenes" aria-hidden="true">
        {APPS.map((a, i) => (
          <div key={a.id} className="scene" ref={(el) => (scenes.current[i] = el)}>
            <div className={`scene-img ${i === active ? 'kb' : ''}`} style={{ backgroundImage: `url(${a.image})` }} />
          </div>
        ))}
      </div>
      <div className="shade" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <div className="ui">
        <header className="top">
          <p className="date">{date}</p>
          <p className="hello">
            {g1} <em>{g2}</em>, Harshita
          </p>
        </header>

        <p className="count">
          {String(active + 1).padStart(2, '0')} <span>/ {String(APPS.length).padStart(2, '0')}</span>
        </p>

        <section className="feature" aria-live="polite">
          <h1 className="title" ref={titleRef} key={app.id} aria-label={app.name}>
            {[...app.name].map((c, i) => (
              <span key={i} className="ch-wrap" aria-hidden="true">
                <span className="ch">{c === ' ' ? ' ' : c}</span>
              </span>
            ))}
          </h1>
          <p className="blurb" ref={blurbRef}>{app.blurb}</p>
          <button className="open" onClick={() => open(active)} onPointerDown={(e) => e.stopPropagation()} style={{ '--accent': app.accent }}>
            Open {app.name} <span aria-hidden="true">→</span>
          </button>
        </section>

        <div className="track" role="listbox" aria-label="Your apps" aria-activedescendant={`card-${app.id}`}>
          {APPS.map((a, i) => (
            <button
              key={a.id}
              id={`card-${a.id}`}
              role="option"
              aria-selected={i === active}
              aria-label={`${a.name}. ${a.blurb}`}
              className={`card ${i === active ? 'on' : ''}`}
              ref={(el) => (cards.current[i] = el)}
              onClick={() => onCardClick(i)}
              style={{ backgroundImage: `url(${a.image})` }}
            >
            </button>
          ))}
        </div>

        {note && <p className="note">{note}</p>}
      </div>

      <div className="curtain" aria-hidden="true" />
    </div>
  )
}
