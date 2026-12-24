import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: { absolute: 'Page not found | Parth Padhiar' } }

export default function NotFound() {
  return (
    <section className="lost field solid" data-nav="ground">
      <div className="wrap">
        <h1>Nothing lives here</h1>
        <p className="lead">The page you followed has moved or never existed.</p>
        <Link className="button" href="/work">See my works instead</Link>
      </div>
    </section>
  )
}
