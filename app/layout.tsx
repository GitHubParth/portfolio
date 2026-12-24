import type { Metadata, Viewport } from 'next'
import { Epilogue } from 'next/font/google'
import Footer from '@/components/Footer'
import Nav from '@/components/Nav'
import PageRift from '@/components/PageRift'
import Providers from '@/components/Providers'
import { site } from '@/content/site'
import './globals.css'

const epilogue = Epilogue({ subsets: ['latin'], variable: '--font', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, full-stack developer`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, title: `${site.name}, full-stack developer`, description: site.description, url: '/' },
  twitter: { card: 'summary_large_image' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Set the visitor's theme before the first paint.
const early = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='dark'?'dark':'light'}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={epilogue.variable} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <noscript><style>{'[data-rise]{opacity:1!important;transform:none!important;clip-path:none!important}'}</style></noscript>
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <PageRift />
        </Providers>
      </body>
    </html>
  )
}
