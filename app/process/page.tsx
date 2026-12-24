import Ask from '@/components/Ask'
import Journey from '@/components/Journey'
import { meta } from '@/lib/seo'

export const metadata = meta({ title: 'Process', path: '/process', description: 'How Parth Padhiar builds software: one tap followed through a product, from the button to the database and back.' })

export default function Process() {
  return (
    <>
      <Journey />
      <Ask />
    </>
  )
}
