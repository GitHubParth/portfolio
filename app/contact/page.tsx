import type { Metadata } from 'next'
import Address from '@/components/Address'

export const metadata: Metadata = { title: 'Contact', description: 'Write to Parth Padhiar about a project.' }

export default function Contact() {
  return (
    <section className="contact field-accent solid" data-nav="accent">
      <div className="wrap contact-in">
        <div className="contact-top">
          <h1>Let’s build both halves</h1>
          <p className="lead">Tell me what you’re making and which half needs work. A few lines are plenty.</p>
        </div>
        <Address />
      </div>
    </section>
  )
}
