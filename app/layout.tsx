import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Dice Crossword Solver',
  description: 'Solve your dice crossword puzzle with AI-powered suggestions',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

