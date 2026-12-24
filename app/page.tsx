import Act from '@/components/act/Act'
import Ask from '@/components/Ask'
import Rooms from '@/components/Rooms'
import { featured } from '@/content/projects'

export default function Home() {
  return (
    <>
      <Act projects={featured} />
      <Rooms />
      <Ask />
    </>
  )
}
