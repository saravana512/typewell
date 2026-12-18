import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from 'react'
import './site-tour.css'

const STEPS = [
  {
    target: 'practice',
    title: 'Welcome to Typewell',
    description: 'Practice at your own pace. Your first keystroke starts the timer; no account is needed.',
  },
  {
    target: 'practice-settings',
    title: 'Make each test yours',
    description: 'Choose a timed test, a word count, or a quote. Add punctuation or numbers when you’re ready.',
  },
  {
    target: 'visual-keyboard',
    title: 'Find your next key',
    description: 'The on-screen keyboard follows your typing and highlights the key you just pressed.',
  },
  {
    target: 'theme-settings',
    title: 'Set up your space',
    description: 'Open Theme & display to choose a palette, light or dark appearance, typing font, and caret style.',
  },
  {
    target: 'sound-settings',
    title: 'Find your typing rhythm',
    description: 'Open the speaker to toggle key sounds or adjust their volume. You can mute them whenever you like.',
  },
  {
    target: 'nav-learn',
    title: 'Learn step by step',
    description: 'The Learn section has guided lessons, finger placement, and practice that starts with the basics.',
  },
  {
    target: 'nav-progress',
    title: 'See how you’re improving',
    description: 'Progress shows your recent tests, accuracy, and speed. Your history stays in this browser.',
  },
  {
    target: 'nav-guide',
    title: 'Keep helpful tips close',
    description: 'Open the Typing handbook for practical guidance.',
  },
  {
    target: 'help',
    title: 'Help is always close',
    description: 'Open Help & shortcuts for quick tips. Press ? to open it and Esc to restart a practice test.',
  },
] as const

type TourLayout = {
  spotlight: CSSProperties
  card: CSSProperties
}

export function SiteTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [stepIndex, setStepIndex] = useState(0)
  const [layout, setLayout] = useState<TourLayout | null>(null)
  const cardRef = useRef<HTMLElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const step = STEPS[stepIndex]

  useEffect(() => {
    if (open) setStepIndex(0)
  }, [open])

  useEffect(() => {
    if (!open) {
      setLayout(null)
      return
    }

    const foundTarget = [...document.querySelectorAll<HTMLElement>(`[data-tour="${step.target}"]`)]
      .find(element => element.getClientRects().length > 0)
    if (!foundTarget) {
      console.error(`Could not find the "${step.target}" target for the site tour.`)
      setLayout(null)
      return
    }
    const target = foundTarget
    const targetBounds = target.getBoundingClientRect()
    if (!target.closest('.sidebar')
      && (targetBounds.top < 16 || targetBounds.bottom > window.innerHeight - 16)) {
      target.scrollIntoView({
        block: 'center',
        inline: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }

    function updateLayout() {
      const bounds = target.getBoundingClientRect()
      const cardHeight = cardRef.current?.getBoundingClientRect().height ?? 220
      const cardWidth = Math.min(360, window.innerWidth - 32)
      const padding = 16
      const gap = 14
      const targetCenter = bounds.left + bounds.width / 2
      const left = Math.max(padding, Math.min(targetCenter - cardWidth / 2, window.innerWidth - cardWidth - padding))
      const spaceBelow = Math.max(0, window.innerHeight - padding - bounds.bottom - gap)
      const spaceAbove = Math.max(0, bounds.top - gap - padding)
      const fitsBelow = spaceBelow >= cardHeight
      const fitsAbove = spaceAbove >= cardHeight
      const placeBelow = fitsBelow || (!fitsAbove && spaceBelow >= spaceAbove)
      const availableSpace = placeBelow ? spaceBelow : spaceAbove
      const top = placeBelow
        ? bounds.bottom + gap
        : bounds.top - gap - Math.min(cardHeight, availableSpace)

      setLayout({
        spotlight: {
          left: bounds.left - 6,
          top: bounds.top - 6,
          width: bounds.width + 12,
          height: bounds.height + 12,
        },
        card: { left, top, maxHeight: `min(${availableSpace}px, calc(100dvh - 32px))` },
      })
    }

    const observer = new ResizeObserver(updateLayout)
    observer.observe(target)
    if (cardRef.current) observer.observe(cardRef.current)
    window.addEventListener('resize', updateLayout)
    window.addEventListener('scroll', updateLayout, true)
    updateLayout()

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateLayout)
      window.removeEventListener('scroll', updateLayout, true)
    }
  }, [open, step.target])

  useEffect(() => {
    if (open) nextButtonRef.current?.focus()
  }, [open, stepIndex])

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab' || !cardRef.current) return
    const buttons = [...cardRef.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  if (!open) return null

  const isLastStep = stepIndex === STEPS.length - 1

  return (
    <div className="site-tour-layer" onKeyDown={handleKeyDown}>
      {layout && <div className="site-tour-spotlight" style={layout.spotlight} aria-hidden="true" />}
      <section ref={cardRef} className="site-tour-card" style={layout?.card} role="dialog"
        aria-modal="true" aria-labelledby="site-tour-title" aria-describedby="site-tour-description">
        <div className="site-tour-progress">
          <span>YOUR TYPEWELL TOUR</span>
          <span>Step {stepIndex + 1} of {STEPS.length}</span>
        </div>
        <div className="site-tour-progress-track" aria-hidden="true">
          <span style={{ width: `${(stepIndex + 1) / STEPS.length * 100}%` }} />
        </div>
        <h2 id="site-tour-title">{step.title}</h2>
        <p id="site-tour-description">{step.description}</p>
        <div className="site-tour-actions">
          <button type="button" className="site-tour-skip" onClick={onClose}>Skip tour</button>
          <div className="site-tour-step-actions">
            {stepIndex > 0 && <button type="button" className="site-tour-back"
              onClick={() => setStepIndex(index => index - 1)}>Back</button>}
            <button ref={nextButtonRef} type="button" className="site-tour-next"
              onClick={() => isLastStep ? onClose() : setStepIndex(index => index + 1)}>
              {isLastStep ? 'Finish tour' : 'Next'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
