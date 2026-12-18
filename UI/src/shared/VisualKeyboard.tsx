import type { CSSProperties } from 'react'
import { fingerForKey, physicalKey } from '../features/learn/fingers'
import './visual-keyboard.css'

const COMPACT_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const FULL_ROWS = ['1234567890-=', 'qwertyuiop[]\\', 'asdfghjkl;\'', 'zxcvbnm,./']

function reachArrow(source: string, target: string, rows: string[]): string {
  const offsets = rows.map((_, index) => index * 0.5)
  const sourceRow = rows.findIndex(row => row.includes(source))
  const targetRow = rows.findIndex(row => row.includes(target))
  if (sourceRow < 0 || targetRow < 0) return '↑'
  const sourceX = rows[sourceRow].indexOf(source) + offsets[sourceRow]
  const targetX = rows[targetRow].indexOf(target) + offsets[targetRow]
  const dx = targetX - sourceX
  const dy = targetRow - sourceRow
  if (dy < 0) return dx < -0.5 ? '↖' : dx > 0.5 ? '↗' : '↑'
  if (dy > 0) return dx < -0.5 ? '↙' : dx > 0.5 ? '↘' : '↓'
  return dx < 0 ? '←' : dx > 0 ? '→' : '·'
}

export function VisualKeyboard({
  activeKey = '',
  nextKey = '',
  fingerColors = false,
  reachFrom = '',
  homePulse = '',
  expanded = false,
  showHomeRow = false,
  showModifiers = false,
  activeShift = '',
}: {
  activeKey?: string
  nextKey?: string
  fingerColors?: boolean
  reachFrom?: string
  homePulse?: string
  expanded?: boolean
  showHomeRow?: boolean
  showModifiers?: boolean
  activeShift?: 'ShiftLeft' | 'ShiftRight' | ''
}) {
  const rows = expanded ? FULL_ROWS : COMPACT_ROWS
  const targetKey = physicalKey(nextKey)
  const sourceKey = physicalKey(reachFrom)

  return (
    <section className={`keyboard-section shared-keyboard-section ${fingerColors ? 'finger-colored' : ''}`}
      data-tour={!fingerColors ? 'visual-keyboard' : undefined} aria-label="Visual keyboard">
      <div className="keyboard" data-expanded={expanded}>
        {rows.map((row, rowIndex) => (
          <div className={`key-row row-${rowIndex}`} key={row}>
            {row.split('').map(key => {
              const finger = fingerForKey(key)
              const isNext = targetKey === key
              return (
                <span key={key} className={[
                  'key',
                  activeKey === key ? 'pressed' : '',
                  (showHomeRow ? 'asdfjkl;'.includes(key) : 'fj'.includes(key)) ? 'home-key' : '',
                  isNext ? 'next-key' : '',
                  homePulse === key ? 'home-pulse' : '',
                ].filter(Boolean).join(' ')}
                style={fingerColors ? { '--finger-color': finger.color } as CSSProperties : undefined}
                data-key={key} aria-label={`${key === ' ' ? 'space' : key}${isNext ? ', next key' : ''}`}>
                  {key}
                  {sourceKey && sourceKey !== targetKey && isNext &&
                    <span className="reach-origin" aria-hidden="true">{reachArrow(sourceKey, key, rows)}</span>}
                </span>
              )
            })}
          </div>
        ))}
        {showModifiers && <div className="key-row modifier-row">
          {(['ShiftLeft', 'ShiftRight'] as const).map(key => (
            <span key={key} className={`key modifier-key ${activeShift === key ? 'next-key' : ''}`}
              style={fingerColors ? { '--finger-color': fingerForKey(key).color } as CSSProperties : undefined}>
              {key === 'ShiftLeft' ? 'left Shift' : 'right Shift'}
            </span>
          ))}
        </div>}
        <div className="key-row">
          <span className={`key space-key ${activeKey === ' ' || targetKey === ' ' ? 'next-key' : ''}`}
            style={fingerColors ? { '--finger-color': fingerForKey(' ').color } as CSSProperties : undefined}>
            space
          </span>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {nextKey ? `Next key ${nextKey}` : 'No next key'}
      </span>
    </section>
  )
}
