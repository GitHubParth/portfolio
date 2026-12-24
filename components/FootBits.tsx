'use client'
import { useSyncExternalStore } from 'react'
import { glideTo } from './Providers'

const clock = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })

/** The time where I am, so nobody has to work it out before writing. */
export function LocalTime() {
  const now = useSyncExternalStore(
    (cb) => {
      const id = setInterval(cb, 5000)
      return () => clearInterval(id)
    },
    () => clock.format(new Date()),
    () => '',
  )
  return <p>{now ? `It’s ${now} in India` : 'Based in India'}</p>
}

export function ToTop() {
  return <button type="button" className="link" onClick={() => glideTo('main')}>Back to the top</button>
}
