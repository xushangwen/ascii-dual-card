'use client'
import { useState, useEffect } from 'react'
import { AsciiCard } from '@/components/AsciiCard'

const CARD_DATA = [
  {
    title: 'Turn Analysis Into Authority.',
    description: "Don't just track the moment — narrate it. Generate high-fidelity ASCII art from any video source in real time.",
    defaultFgColor: '#5250e0',
  },
  {
    title: 'Share The Narrative.',
    description: "Don't just share a screenshot. Broadcast living ASCII art that captures motion, texture, and visual identity.",
    defaultFgColor: '#9b79d4',
  },
]

export default function Home() {
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <main
      className="min-h-screen flex items-center justify-center transition-colors duration-300"
      style={{ background: darkMode ? '#0e0e0e' : '#e5e5e5' }}
    >
      <div className="flex items-center gap-[clamp(56px,10vw,160px)] px-6 py-8">
        {CARD_DATA.map((card, i) => (
          <AsciiCard
            key={i}
            title={card.title}
            description={card.description}
            defaultFgColor={card.defaultFgColor}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode(d => !d)}
          />
        ))}
      </div>
    </main>
  )
}
