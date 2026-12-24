'use client'
import { useState } from 'react'
import { site } from '@/content/site'

const letters = (word: string, from: number) =>
  [...word].map((c, i) => <i key={i} style={{ animationDelay: `${180 + (from + i) * 16}ms` }}>{c}</i>)

export default function Address() {
  const [copied, setCopied] = useState(false)
  const [user, host] = site.email.split('@')
  return (
    <>
      <a className="address" href={`mailto:${site.email}?subject=${encodeURIComponent('A project for you')}`}>
        <span className="sr">{site.email}</span>
        <span aria-hidden="true">{letters(user, 0)}</span><wbr /><span aria-hidden="true">{letters(`@${host}`, user.length)}</span>
      </a>
      <div className="contact-foot">
        <button
          type="button"
          className="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(site.email)
              setCopied(true)
              setTimeout(() => setCopied(false), 2200)
            } catch {
              location.href = `mailto:${site.email}`
            }
          }}
        >
          <span aria-live="polite">{copied ? 'Address copied' : 'Copy the address'}</span>
        </button>
        <ul>
          {site.social.map((s) => (
            <li key={s.href}><a className="link" href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>
          ))}
        </ul>
      </div>
    </>
  )
}
