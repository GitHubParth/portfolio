import type { Metadata } from 'next'
import Ask from '@/components/Ask'
import Latest from '@/components/Latest'
import Wall from '@/components/Wall'
import { projects } from '@/content/projects'

export const metadata: Metadata = { title: 'Work', description: `${projects.length} projects: products, websites, mobile apps and work with models and data.` }
export const revalidate = 86400

export default function Work() {
  return (
    <>
      <section className="page-head field solid" data-nav="ground">
        <div className="wrap">
          <h1>All {projects.length} of them</h1>
          <p className="lead">Every project worth showing, from software a film crew signs in to each morning to the practice pieces that taught me how.</p>
          <Wall />
        </div>
      </section>
      <Latest />
      <Ask />
    </>
  )
}
