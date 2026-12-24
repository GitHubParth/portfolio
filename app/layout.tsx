import type { Metadata, Viewport } from 'next'
import { Epilogue } from 'next/font/google'
import Footer from '@/components/Footer'
import Nav from '@/components/Nav'
import PageRift from '@/components/PageRift'
import Providers from '@/components/Providers'
import { site } from '@/content/site'
import { meta } from '@/lib/seo'
import './globals.css'

const epilogue = Epilogue({ subsets: ['latin'], variable: '--font', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  ...meta({ description: site.description, path: '/' }),
  // Every page sets these for itself, so a missing page has neither.
  alternates: undefined,
  robots: undefined,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  verification: { google: site.googleVerification || undefined },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#111214' }

// Set the visitor's theme before the first paint.
const early = `try{document.documentElement.dataset.theme=localStorage.getItem('lamp')==='light'?'light':'dark'}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={epilogue.variable} data-theme="dark" suppressHydrationWarning>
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
