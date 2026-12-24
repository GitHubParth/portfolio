import Act from '@/components/act/Act'
import Ask from '@/components/Ask'
import Rooms from '@/components/Rooms'
import JsonLd from '@/components/JsonLd'
import { featured } from '@/content/projects'
import { site } from '@/content/site'
import { meta, person, website } from '@/lib/seo'

export const metadata = meta({ description: site.description, path: '/' })

export default function Home() {
  return (
    <>
      <JsonLd graph={[website, person]} />
      <Act projects={featured} />
      <Rooms />
      <Ask />
    </>
  )
}
