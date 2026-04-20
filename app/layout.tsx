import type { Metadata } from 'next'
import { Space_Grotesk, JetBrains_Mono, Playfair_Display } from 'next/font/google'
import './globals.css'
import 'remixicon/fonts/remixicon.css'

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
})

const playfairDisplay = Playfair_Display({
  variable: '--font-playfair-display',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'ASCII Dual Card',
  description: 'Real-time ASCII art video cards',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable} h-full`}
    >
      <body className="h-full font-space antialiased">{children}</body>
    </html>
  )
}
