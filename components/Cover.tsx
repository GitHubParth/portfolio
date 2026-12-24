import Image from 'next/image'
import type { Project } from '@/content/projects'

/** A project's picture: a screen, a phone on a plate, or large words when there is neither. */
export default function Cover({ p, sizes, eager }: { p: Project; sizes: string; eager?: boolean }) {
  if (!p.image) return <span className="print" aria-hidden="true"><span>{p.print?.[0]}<br />{p.print?.[1]}</span></span>
  if (p.phone)
    return (
      <span className="on-phone">
        <Image src={p.image} alt={p.alt ?? ''} width={860} height={1864} sizes={sizes} loading={eager ? 'eager' : 'lazy'} />
      </span>
    )
  return <Image src={p.image} alt={p.alt ?? ''} width={2160} height={1350} sizes={sizes} loading={eager ? 'eager' : 'lazy'} />
}
