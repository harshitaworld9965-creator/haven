import { useEffect, useState } from 'react'

// A live clock. Each digit gently rolls up when it changes.
function Digits({ text, className }) {
  return (
    <span className={className}>
      {[...text].map((d, i) => (
        <span key={`${i}-${d}`} className="digit">
          {d}
        </span>
      ))}
    </span>
  )
}

export default function Clock({ now }) {
  const h = now.getHours()
  const hh = String(h % 12 || 12)
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')

  return (
    <p className="clock" aria-label={now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}>
      <Digits text={hh} className="clock-hm" />
      <span className="colon" aria-hidden="true">:</span>
      <Digits text={mm} className="clock-hm" />
      <span className="clock-sec" aria-hidden="true">
        <Digits text={ss} />
        <span className="ampm">{h >= 12 ? 'pm' : 'am'}</span>
      </span>
    </p>
  )
}

// Ticks exactly on each new second.
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let t
    const tick = () => {
      setNow(new Date())
      t = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    t = setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    return () => clearTimeout(t)
  }, [])
  return now
}
