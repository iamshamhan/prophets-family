import type { Metadata, Viewport } from 'next'
import { Alegreya_Sans, Amiri, Amiri_Quran } from 'next/font/google'
import { SkyGate } from '@/components/sky/SkyGate'
import './globals.css'

const text = Alegreya_Sans({ weight: ['400', '500', '700'], subsets: ['latin', 'latin-ext'], variable: '--font-text' })
const name = Amiri({ weight: ['400', '700'], subsets: ['latin', 'latin-ext', 'arabic'], variable: '--font-name' })
const quran = Amiri_Quran({ weight: '400', subsets: ['arabic'], variable: '--font-quran', preload: false })

const title = 'Family of the Prophets'
const description = 'Travel through a sky of stars, from Adam (AS) to Muhammad ﷺ, and open the story of each prophet.'

export const metadata: Metadata = {
  title: { default: title, template: `%s | ${title}` },
  description,
  openGraph: { title, description, type: 'website' },
}
export const viewport: Viewport = { themeColor: '#070b1f', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${name.variable} ${quran.variable}`}>
      <body>
        <SkyGate />
        {children}
      </body>
    </html>
  )
}
