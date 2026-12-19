import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Icon } from '../../shared/Icon'
import { PageHeading } from '../../shared/PageHeading'
import { VisualKeyboard } from '../../shared/VisualKeyboard'
import type { Lesson } from './curriculum'
import { fingerForKey, fingerHint, homeKeyFor, physicalKey } from './fingers'
import { HandGuide } from './HandGuide'
import type { LessonStage } from './useLesson'
import { useLesson } from './useLesson'

const STAGE_TITLES: Record<LessonStage, string> = {
  learn: 'Learn',
  try: 'Try',
  drill: 'Drill',
  words: 'Words',
  check: 'Check',
  complete: 'Results',
}

export function LessonPlayer({
  lesson,
  onBack,
  onNext,
  onComplete,
}: {
  lesson: Lesson
  onBack: () => void
  onNext: () => void
  onComplete: (accuracy: number, missedKeys: string[]) => void
}) {
  const lessonFlow = useLesson(lesson, onComplete)
  const {
    stage,
    target,
    position,
    accuracy,
    mistakes,
    nextCharacter,
    finishedTarget,
    press,
    advance,
    restart,
    missedKeys,
    retryMissed,
    retrying,
    retryMistakes,
  } = lessonFlow
  const [dontLook, setDontLook] = useState(false)
  const [wrongKey, setWrongKey] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [lastActivity, setLastActivity] = useState(() => Date.now())
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const errorTimer = useRef<number | undefined>(undefined)
  const firstNewKey = stage === 'learn' ? lesson.newKeys[0] : ''
  const currentFinger = nextCharacter
    ? fingerForKey(nextCharacter).id
    : firstNewKey
      ? fingerForKey(firstNewKey).id
      : ''
  const homeKey = nextCharacter ? homeKeyFor(nextCharacter) : ''
  const activeShift =
    nextCharacter &&
    (nextCharacter !== nextCharacter.toLowerCase() ||
      '!@#$%^&*()_+{}|:"<>?'.includes(nextCharacter))
      ? fingerForKey(physicalKey(nextCharacter)).id.startsWith('left-')
        ? 'ShiftRight'
        : 'ShiftLeft'
      : ''
  const hint = useMemo(
    () => (nextCharacter ? fingerHint(nextCharacter) : lesson.tip),
    [lesson.tip, nextCharacter],
  )
  const passed = accuracy >= 95
  const numberOfStages = 5

  useEffect(() => {
    if (stage === 'complete') return
    inputRef.current?.focus()
  }, [stage, position])

  useEffect(() => {
    if (stage === 'complete' || showHint) return
    const timer = window.setTimeout(
      () => setShowHint(true),
      Math.max(0, 2000 - (Date.now() - lastActivity)),
    )
    return () => window.clearTimeout(timer)
  }, [lastActivity, showHint, stage])

  useEffect(() => () => window.clearTimeout(errorTimer.current), [])

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        event.key === 'Tab' ||
        event.key === 'Escape' ||
        (event.key === 'Enter' && finishedTarget)
      )
        return
      if (event.key.length !== 1) return
      event.preventDefault()
      setLastActivity(Date.now())
      setShowHint(false)
      const correct = press(event.key)
      if (!correct) {
        setWrongKey(true)
        window.clearTimeout(errorTimer.current)
        errorTimer.current = window.setTimeout(() => setWrongKey(false), 350)
      }
    },
    [finishedTarget, press],
  )

  function continueStage() {
    if (stage === 'check') {
      advance()
      return
    }
    if (stage === 'learn' || finishedTarget) advance()
  }

  return (
    <>
      <PageHeading
        eyebrow={`UNIT ${lesson.unit} · ${lesson.title.toUpperCase()}`}
        title={lesson.title}
        description={lesson.description}
        decoration={
          <button className="learn-back" onClick={onBack}>
            <Icon name="arrow" size={16} /> Course map
          </button>
        }
      />
      <section className="lesson-player" aria-label={`Lesson ${lesson.title}`}>
        {stage !== 'complete' ? (
          <>
            <div className="lesson-progress-row">
              <div className="lesson-stage-label">
                <span>{STAGE_TITLES[stage]}</span>
                <span>
                  Step{' '}
                  {Math.min(
                    ['learn', 'try', 'drill', 'words', 'check'].indexOf(stage) + 1,
                    numberOfStages,
                  )}{' '}
                  of {numberOfStages}
                </span>
              </div>
              <div
                className="lesson-progress-track"
                aria-label={`${Math.round((position / Math.max(target.length, 1)) * 100)} percent complete`}
              >
                <span
                  style={{
                    width: `${stage === 'learn' ? 0 : (position / Math.max(target.length, 1)) * 100}%`,
                  }}
                />
              </div>
            </div>

            {stage === 'learn' && (
              <div className="lesson-intro">
                <span className="card-icon">
                  <Icon name="book" size={22} />
                </span>
                <div>
                  <h2>Learn the movement</h2>
                  <p>{lesson.tip}</p>
                </div>
                {lesson.newKeys.length > 0 && (
                  <div className="new-keys" aria-label="New keys">
                    {lesson.newKeys.map((key) => (
                      <kbd key={key}>{key.replace('Shift', 'Shift ')}</kbd>
                    ))}
                  </div>
                )}
                <HandGuide activeFinger={currentFinger} />
              </div>
            )}

            <div
              className={`lesson-typing-card ${wrongKey ? 'wrong-key' : ''}`}
              onClick={() => inputRef.current?.focus()}
            >
              <div className="lesson-target" aria-label="Lesson typing text">
                {target ? (
                  Array.from(target).map((character, index) => (
                    <span
                      className={index < position ? 'typed' : index === position ? 'current' : ''}
                      key={`${index}-${character}`}
                    >
                      {character === ' ' ? '·' : character}
                    </span>
                  ))
                ) : (
                  <span className="lesson-nontyping">Press continue when you are ready.</span>
                )}
              </div>
              <textarea
                ref={inputRef}
                className="lesson-input"
                aria-label="Type the lesson text"
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value=""
                onChange={() => undefined}
                onKeyDown={onKeyDown}
              />
            </div>

            <div className="lesson-guidance">
              <HandGuide activeFinger={currentFinger} />
              <p aria-live="polite">
                {showHint || stage === 'learn'
                  ? hint
                  : `Keep going — ${accuracy}% accuracy so far.`}
              </p>
            </div>
            {!dontLook && stage !== 'learn' && (
              <VisualKeyboard
                expanded
                fingerColors
                showHomeRow
                showModifiers
                activeShift={activeShift}
                nextKey={nextCharacter}
                reachFrom={nextCharacter ? homeKey : ''}
                homePulse={nextCharacter && homeKey !== physicalKey(nextCharacter) ? homeKey : ''}
              />
            )}
            {stage !== 'learn' && (
              <button
                className="look-toggle"
                onClick={() => setDontLook((value) => !value)}
                aria-pressed={dontLook}
              >
                {dontLook ? 'Show the keyboard' : "Don't look — hide the keyboard"}
              </button>
            )}

            <div className="lesson-status">
              <span>
                Accuracy <strong>{accuracy}%</strong>
              </span>
              <span>
                {retrying ? 'Review misses' : 'Mistakes'}{' '}
                <strong>{retrying ? retryMistakes : mistakes}</strong>
              </span>
              {stage === 'learn' || finishedTarget ? (
                <button className="primary-button" onClick={continueStage}>
                  {retrying ? 'Finish key review' : stage === 'check' ? 'See results' : 'Continue'}{' '}
                  <Icon name="arrow" size={16} />
                </button>
              ) : (
                <span className="lesson-encouragement">Easy does it. Accuracy first.</span>
              )}
            </div>
          </>
        ) : (
          <div className="lesson-results">
            <div className="result-icon">
              <Icon name={passed ? 'award' : 'reset'} size={23} />
            </div>
            <h2>{passed ? 'Lovely work!' : 'Let’s try that again'}</h2>
            <p>
              {passed
                ? 'You passed this lesson. Keep building your comfortable rhythm.'
                : 'You need 95% accuracy to pass. A slower retry is a good next step.'}
            </p>
            <div className="lesson-result-stats">
              <div>
                <strong>{accuracy}%</strong>
                <span>accuracy</span>
              </div>
              <div>
                <strong>{mistakes}</strong>
                <span>mistakes</span>
              </div>
              <div>
                <strong>{passed ? (accuracy >= 100 ? 3 : accuracy >= 98 ? 2 : 1) : 0} ★</strong>
                <span>stars</span>
              </div>
            </div>
            {missedKeys.length > 0 && (
              <p className="missed-keys">Keys to revisit: {missedKeys.join(' · ')}</p>
            )}
            <div className="lesson-result-actions">
              {missedKeys.length > 0 && (
                <button className="secondary-button" onClick={retryMissed}>
                  Retry missed keys
                </button>
              )}
              <button className="secondary-button" onClick={restart}>
                Retry lesson
              </button>
              {passed && (
                <button className="primary-button" onClick={onNext}>
                  {lesson.id === 'graduation' ? 'Continue to Practice' : 'Next lesson'}{' '}
                  <Icon name="arrow" size={16} />
                </button>
              )}
              {!passed && (
                <button className="primary-button" onClick={onBack}>
                  Back to course map
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  )
}
