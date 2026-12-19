import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithRef } from 'react'
import type { CaretStyle, TypingFont } from '../display/themes'
import type { alignPassage } from './alignPassage'

export function TypingInput({
  alignment,
  passage,
  focused,
  running,
  caretStyle,
  typingFont,
  inputProps,
}: {
  alignment: ReturnType<typeof alignPassage>
  passage: string
  focused: boolean
  running: boolean
  caretStyle: CaretStyle
  typingFont: TypingFont
  inputProps: ComponentPropsWithRef<'textarea'>
}) {
  const textRef = useRef<HTMLDivElement>(null)
  const characterRef = useRef<HTMLSpanElement>(null)
  const caretRef = useRef<HTMLSpanElement>(null)
  const { runs, cursor, cursorError } = alignment

  const positionCaret = useCallback((animate: boolean) => {
    const character = characterRef.current
    const caret = caretRef.current
    const container = textRef.current
    if (!character || !caret || !container) return
    const characterBox = character.getBoundingClientRect()
    const containerBox = container.getBoundingClientRect()
    const style = getComputedStyle(container)
    const lineHeight = parseFloat(style.lineHeight)
    const height = parseFloat(style.fontSize) * 1.25
    const characterTop = characterBox.top - containerBox.top + container.scrollTop
    const row = Math.round(characterTop / lineHeight)
    const styleName = caret.dataset.style
    const isLine = styleName === 'line'
    const left = characterBox.left - containerBox.left + container.scrollLeft - 1
    const x = isLine ? Math.max(0, left) : left
    const caretHeight = styleName === 'underline' ? 2 : height
    const caretWidth = isLine ? 2 : Math.max(characterBox.width, 2)
    const y =
      styleName === 'underline'
        ? characterTop + characterBox.height - caretHeight
        : styleName === 'block'
          ? characterTop
          : characterTop + (characterBox.height - height) / 2
    const smooth =
      animate &&
      caret.dataset.positioned === 'true' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    caret.dataset.smooth = String(smooth)
    caret.style.width = `${caretWidth}px`
    caret.style.height = `${caretHeight}px`
    caret.style.transform = `translate3d(${x}px, ${y}px, 0)`
    caret.dataset.positioned = 'true'
    const scrollTarget = Math.max(0, (row - 1) * lineHeight)
    // Keep the active line in view without restarting the same scroll each key.
    if (!smooth || container.dataset.scrollTarget !== String(scrollTarget)) {
      container.scrollTo({ top: scrollTarget, behavior: smooth ? 'smooth' : 'instant' })
      container.dataset.scrollTarget = String(scrollTarget)
    }
  }, [])

  useLayoutEffect(() => {
    positionCaret(running)
  }, [alignment, passage, running, positionCaret])

  useLayoutEffect(() => {
    positionCaret(false)
  }, [caretStyle, typingFont, positionCaret])

  useLayoutEffect(() => {
    const caret = caretRef.current
    if (!caret || caretStyle !== 'line') return
    caret.dataset.idle = 'false'
    if (!focused) return
    const timer = window.setTimeout(() => {
      caret.dataset.idle = 'true'
    }, 550)
    return () => window.clearTimeout(timer)
  }, [alignment, passage, caretStyle, focused])

  useEffect(() => {
    const container = textRef.current
    if (!container) return
    let active = true
    const reposition = () => positionCaret(false)
    const observer = new ResizeObserver(reposition)
    observer.observe(container)
    document.fonts.addEventListener('loadingdone', reposition)
    void document.fonts.ready.then(() => {
      if (active) reposition()
    })
    return () => {
      active = false
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', reposition)
    }
  }, [positionCaret])

  return (
    <div className={`typing-area ${focused ? 'focused' : ''}`}>
      <div className="typing-words" ref={textRef} aria-hidden="true">
        {runs.map(({ text, match }, index) => (
          <span key={index} className={match}>
            {text}
          </span>
        ))}
        {cursor < passage.length && (
          <span
            ref={characterRef}
            className={cursorError ? 'current-character incorrect' : 'current-character'}
          >
            {passage[cursor]}
          </span>
        )}
        {passage.slice(cursor + 1)}
        <span ref={caretRef} className="typing-caret" data-style={caretStyle}>
          <span key={caretStyle === 'line' ? 'line' : cursor} />
        </span>
      </div>
      <textarea
        {...inputProps}
        aria-label="Typing test input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-describedby="typing-instructions"
      />
    </div>
  )
}
