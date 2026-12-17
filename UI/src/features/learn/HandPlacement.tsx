import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Icon } from '../../shared/Icon'
import { PageHeading } from '../../shared/PageHeading'
import type { Lesson } from './curriculum'
import { fingerForKey } from './fingers'
import './hand-placement.css'

const HOME_KEYS = [...'asdfghjkl;']
const LEFT_HAND = 'asdf'
const RIGHT_HAND = 'jkl;'
const keyX = (key: string) => 64 + HOME_KEYS.indexOf(key) * 42

export function HandPlacement({ lesson, onBack, onFinish }: {
  lesson: Lesson
  onBack: () => void
  onFinish: () => void
}) {
  const findingHome = lesson.id === 'find-home'
  const [replay, setReplay] = useState(0)
  const [pressed, setPressed] = useState({ f: false, j: false })

  function checkHomeKey(event: KeyboardEvent<HTMLButtonElement>) {
    const key = event.key.toLowerCase()
    if ((key !== 'f' && key !== 'j') || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
    event.preventDefault()
    setPressed(current => ({ ...current, [key]: true }))
  }

  return <>
    <PageHeading eyebrow="UNIT 0 · GETTING READY" title={lesson.title} description={lesson.description}
      decoration={<button className="learn-back" onClick={onBack}><Icon name="arrow" size={16} /> Course map</button>} />
    <section className="lesson-player placement-lesson" aria-label={lesson.title}>
      <div className="placement-copy">
        <h2>{findingHome ? 'Find the two bumps' : 'Settle in, then place your hands'}</h2>
        <p>{lesson.tip}</p>
        {!findingHome && <p>Let your index fingers land on <kbd>F</kbd> and <kbd>J</kbd>. Rest the other fingers lightly beside them and keep your thumbs near Space.</p>}
      </div>
      <svg className="placement-demo" viewBox="0 0 506 218" role="img"
        aria-label="Left fingers settle on A, S, D, F. Right fingers settle on J, K, L, semicolon. Thumbs rest near Space.">
        <rect className="placement-board" x="30" y="46" width="446" height="130" rx="14" />
        {HOME_KEYS.map(key => <g key={key} className={
          key === 'f' && pressed.f || key === 'j' && pressed.j ? 'placement-key is-found' : 'placement-key'
        }>
          <rect x={keyX(key) - 18} y="61" width="36" height="46" rx="6" />
          <text x={keyX(key)} y="79">{key.toUpperCase()}</text>
          {(key === 'f' || key === 'j') && <path d={`M${keyX(key) - 4} 87h8`} />}
        </g>)}
        <g className="placement-key">
          <rect x="194" y="141" width="118" height="25" rx="5" />
          <text x="253" y="158">Space</text>
        </g>
        <g key={replay}>
          <PlacementHand side="left" keys={LEFT_HAND} />
          <PlacementHand side="right" keys={RIGHT_HAND} />
        </g>
      </svg>
      {findingHome && <div className="placement-check">
        <button className="secondary-button" onClick={event => event.currentTarget.focus()} onKeyDown={checkHomeKey}
          aria-describedby="placement-check-instructions">Try F and J</button>
        <p id="placement-check-instructions">Focus this button, feel for the bumps, then press <kbd>F</kbd> and <kbd>J</kbd> without looking. Optional.</p>
        <p className="placement-feedback" role="status">
          {pressed.f && pressed.j ? 'Both keys found!' : pressed.f ? 'F found. Now try J.' : pressed.j ? 'J found. Now try F.' : 'Waiting for F and J.'}
        </p>
      </div>}
      <div className="placement-actions">
        <button className="secondary-button" onClick={() => setReplay(value => value + 1)}>
          <Icon name="reset" size={16} /> Replay hand placement
        </button>
        <button className="primary-button" onClick={onFinish}>
          {findingHome ? 'Continue to the space bar' : 'Continue to the home row'} <Icon name="arrow" size={16} />
        </button>
      </div>
    </section>
  </>
}

function PlacementHand({ side, keys }: { side: 'left' | 'right'; keys: string }) {
  const left = side === 'left'
  return <g className={`placement-hand placement-hand-${side}`}>
    <path className="placement-palm" d={left
      ? 'M83 183 Q60 161 61 131 Q63 119 77 119 H179 Q191 119 193 130 L216 143 Q223 149 218 157 Q215 163 205 161 L183 153 Q175 172 158 183 L155 206 H90 Z'
      : 'M423 183 Q446 161 445 131 Q443 119 429 119 H327 Q315 119 313 130 L290 143 Q283 149 288 157 Q291 163 301 161 L323 153 Q331 172 348 183 L351 206 H416 Z'} />
    {[...keys].map(key => {
      const x = keyX(key)
      const base = (left ? 120 : 386) + (x - (left ? 127 : 379)) * .64
      return <g key={key}>
        <path className="placement-finger" d={`M${base} 136 Q${x} 117 ${x} 96`} stroke={fingerForKey(key).color} />
        <circle className="placement-tip" cx={x} cy="96" r="5" />
      </g>
    })}
  </g>
}
