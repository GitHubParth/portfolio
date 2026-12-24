import Address from '@/components/Address'
import { meta } from '@/lib/seo'

export const metadata = meta({ title: 'Contact', path: '/contact', description: 'Write to Parth Padhiar, full-stack developer in India, about a website, web app or mobile app.' })

export default function Contact() {
  return (
    <section className="contact field-accent solid" data-nav="accent">
      <div className="wrap contact-in">
        <div className="contact-top">
          <h1>Let’s build both halves</h1>
          <p className="lead">Tell me what you’re making and where you need help. A few lines are plenty.</p>
        </div>
        <Address />
      </div>
    </section>
  )
}
