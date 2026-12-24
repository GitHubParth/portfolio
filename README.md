# Parth Padhiar, portfolio

A multi-page portfolio in Next.js 16 (App Router), React 19 and TypeScript, with three.js, GSAP, anime.js, Framer Motion and Lenis.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
npm test           # Playwright: builds the site and checks it on desktop and phone
```

## Pages

| Address | What is there |
| --- | --- |
| `/` | Portrait made of dots, five featured projects, four rooms of work |
| `/work` | Every project, with a filter, and the latest GitHub repositories |
| `/work/products`, `websites`, `mobile`, `ai` | One room each, as stacked cards |
| `/projects/<slug>` | The story of one project |
| `/process`, `/about`, `/contact` | How a tap travels, who I am, how to write |

## Changing things

Everything you would want to edit is in `content/`.

- **Photo:** put the file in `public/` and point `portrait.src` in `content/site.ts` at it. The dots on the front page and the picture on `/about` both follow. A cut-out with a transparent background looks best. `focusY` chooses what stays in view when the picture is tall.
- **Colours:** the PALETTE block at the top of `app/globals.css`.
- **Logo:** `components/Logo.tsx`, with the browser icons in `app/icon.svg` and `app/apple-icon.png`, and a copy to use elsewhere in `public/logo.svg`.
- **Email, social links, menu, roles, timeline, tools:** `content/site.ts`.
- **Projects:** `content/projects.ts`. Add an object to the list and it gets a sleeve on `/work`, a card in its rooms and its own page. Leave out `image` and give it two words in `print` instead if there is no screenshot. Pictures go in `public/work/`.
- **GitHub list:** `components/Latest.tsx` reads the public repositories once a day. `HIDE` leaves some out.

## Going live

The site expects to live at https://parthpadhiar.vercel.app. If that changes, edit `url` in `content/site.ts` or set `NEXT_PUBLIC_SITE_URL`.

For search engines, every page has its own title, description, canonical address and share card (`lib/seo.ts`, `public/og.png`), with a sitemap at `/sitemap.xml`. To prove the site is yours in Google Search Console, choose "HTML tag" and paste its code into `googleVerification` in `content/site.ts`.
