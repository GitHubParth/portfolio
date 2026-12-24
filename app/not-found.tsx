import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="lost field solid" data-nav="ground">
      <div className="wrap">
        <h1>Nothing lives here</h1>
        <p className="lead">The page you followed has moved or never existed.</p>
        <Link className="button" href="/work">See the work instead</Link>
      </div>
    </section>
  )
}
