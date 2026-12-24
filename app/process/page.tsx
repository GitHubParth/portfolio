import type { Metadata } from 'next'
import Ask from '@/components/Ask'
import Journey from '@/components/Journey'

export const metadata: Metadata = { title: 'Process', description: 'How one tap travels through a product, from the button to the database and back.' }

export default function Process() {
  return (
    <>
      <Journey />
      <Ask />
    </>
  )
}
