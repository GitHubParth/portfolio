/** Everything personal lives here. Change a line, the whole site follows. */
export const site = {
  first: 'Parth',
  last: 'Padhiar',
  name: 'Parth Padhiar',
  // The address search engines should list. Used in every page's tags, the sitemap and share links.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://parthpadhiar.vercel.app',
  /** The blue line and the text under it in search results. */
  title: 'Parth Padhiar | Full-stack developer in India',
  description:
    'Parth Padhiar is a full-stack developer in India who builds websites, web apps and mobile apps with React, Next.js, React Native and Ruby on Rails.',
  /** The code from Google Search Console, "HTML tag" method: only what is inside content="...". */
  googleVerification: '',
  email: 'parthpadhiar2002@gmail.com',

  /**
   * TO CHANGE YOUR PHOTO: put the new file in /public and point `src` at it.
   * Any size works; it is cropped to a 4:5 frame. `focusY` picks what stays in
   * view when the picture is taller than the frame (0 = top, 1 = bottom).
   */
  portrait: { src: '/portrait.webp', alt: 'Parth Padhiar', focusY: 0 },

  social: [
    { label: 'GitHub', href: 'https://github.com/GitHubParth' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parth-padhiar-6205a5236/' },
    { label: 'Instagram', href: 'https://www.instagram.com/_parth.padhiar_/' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UC_xW0ZmFnwd9w5pHczK80NA' },
  ],
} as const

export const nav = [
  { label: 'Work', href: '/work' },
  { label: 'Process', href: '/process' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

/** These take turns in the flap on the front page. */
export const roles = ['Full-stack developer', 'React developer', 'Rails developer', 'Mobile developer']

/** Your story, newest first. Add a year and the page follows. */
export const story: { year: number; title: string; body: string }[] = [
  { year: 2026, title: 'Shipping on my own name', body: 'My component library went up on npm. Movie Premiere, the Impress site desk, Watchdesk and the APIs behind DDCET and the Keya Reyaan Show followed. A WhatsApp gateway for every product we run closed the year.' },
  { year: 2025, title: 'Into film production', body: 'In April I joined the team building CinemaPro, on the React app and the Rails API at once. I created CineStore, its marketplace, and took on events and guest passes.' },
  { year: 2024, title: 'Client work and first Rails', body: 'Real Studios went live, then a community directory, a research centre and a messaging platform. That summer I wrote my first Rails app.' },
  { year: 2023, title: 'College, hackathons, a festival', body: 'Tickets for a tech festival, a government portal in a hackathon, a leave system for our faculty, and the first version of this portfolio.' },
  { year: 2020, title: 'Opened a GitHub account', body: 'January. The first repository was called PaRtH, capitals and all.' },
  { year: 2018, title: 'First page in HTML', body: 'HTML and CSS, by hand, until the boxes sat where I wanted them.' },
]

/** One RSVP in Movie Premiere, followed from the guest's thumb and back again. */
export const journey: { side: 'see' | 'behind'; what: string; how: string }[] = [
  { side: 'see', what: 'A guest taps “I’ll be there”', how: 'React Native, Expo' },
  { side: 'behind', what: 'The API records the reply', how: 'Ruby on Rails, PostgreSQL' },
  { side: 'behind', what: 'A pass is issued with its own QR code', how: 'Sidekiq, Redis' },
  { side: 'behind', what: 'The pass goes out on WhatsApp', how: 'Twilio' },
  { side: 'see', what: 'It opens on the phone, even offline', how: 'React Native, TypeScript' },
  { side: 'see', what: 'Staff scan it at the door', how: 'The same app, signed in as staff' },
]

export const tools = {
  see: ['React', 'Next.js', 'React Native', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Bootstrap', 'jQuery', 'HTML', 'CSS'],
  behind: ['Ruby on Rails', 'Python', 'FastAPI', 'PHP', 'Java', 'PostgreSQL', 'MySQL', 'Redis', 'Git'],
}
