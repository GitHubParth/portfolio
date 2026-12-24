import Ask from '@/components/Ask'
import JsonLd from '@/components/JsonLd'
import Portrait from '@/components/Portrait'
import { Rise } from '@/components/Reveal'
import Story from '@/components/Story'
import { meta, profile } from '@/lib/seo'

export const metadata = meta({ title: 'About', path: '/about', description: 'Parth Padhiar is a full-stack developer in India, writing code since 2018. The path from HTML and CSS to React, React Native and Ruby on Rails.' })

export default function About() {
  return (
    <>
      <JsonLd graph={[profile]} />
      <section className="about field solid" data-nav="ground">
        <div className="wrap about-grid">
          <Portrait />
          <div className="about-words">
            <h1>I’m Parth</h1>
            <Rise as="blockquote" delay={0.08}>Everything is an art when you put your consciousness in it.</Rise>
            <Rise as="p" delay={0.14}>
              I started with HTML and CSS in 2018, making simple pages look right. Then I wanted to know what happened after the button was pressed, and kept following it: into JavaScript and React, through the API, down to the database and out to the phone.
            </Rise>
            <Rise as="p" delay={0.2}>
              Today I take a feature the whole way. I like work that ends up in someone’s hands: a guest at a cinema door, a producer on set, another developer installing my components.
            </Rise>
            <Rise delay={0.26}>
              <dl className="facts">
                <div><dt>Based in</dt><dd>India</dd></div>
                <div><dt>Writing code since</dt><dd>2018</dd></div>
                <div><dt>Builds for</dt><dd>Web, Android, iPhone</dd></div>
              </dl>
            </Rise>
          </div>
        </div>
      </section>
      <Story />
      <Ask />
    </>
  )
}
