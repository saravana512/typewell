import type { CSSProperties } from 'react'
import type { FingerId } from './fingers'
import { FINGERS } from './fingers'
import './learn.css'

const HANDS: { id: FingerId; x: number; y: number; side: 'left' | 'right' }[] = [
  { id: 'left-pinky', x: 28, y: 29, side: 'left' },
  { id: 'left-ring', x: 49, y: 15, side: 'left' },
  { id: 'left-middle', x: 72, y: 8, side: 'left' },
  { id: 'left-index', x: 96, y: 17, side: 'left' },
  { id: 'right-index', x: 144, y: 17, side: 'right' },
  { id: 'right-middle', x: 168, y: 8, side: 'right' },
  { id: 'right-ring', x: 191, y: 15, side: 'right' },
  { id: 'right-pinky', x: 212, y: 29, side: 'right' },
]

export function HandGuide({ activeFinger }: { activeFinger: FingerId | '' }) {
  return (
    <svg className="hand-guide" viewBox="0 0 240 100" role="img" aria-label={activeFinger ? `${FINGERS[activeFinger].label} highlighted` : 'Both hands'}>
      <path className="hand-palm" d="M22 58c3-13 9-20 18-21l43 5 35 9 35-9 43-5c9 1 15 8 18 21l-9 23c-3 7-10 10-19 10H51c-9 0-16-3-19-10Z" />
      {HANDS.map(({ id, x, y, side }) => (
        <g key={id} className={activeFinger === id ? 'hand-finger active' : 'hand-finger'}
          style={{ '--finger-color': FINGERS[id].color } as CSSProperties}>
          <path d={`M${x} 61V${y + 22}c0-8 12-8 12 0v38`} />
          <circle cx={x + 6} cy={y + 20} r="5" />
          <title>{FINGERS[id].label}{side === 'left' ? ', left hand' : ', right hand'}</title>
        </g>
      ))}
      <path className="hand-thumb" d="M105 69 83 48c-7-6-15 3-9 9l21 24m40-12 22-21c7-6 15 3 9 9l-21 24" />
      <text x="93" y="95">left</text><text x="140" y="95">right</text>
    </svg>
  )
}
