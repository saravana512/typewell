import { lazy, useMemo } from 'react'
import { Icon } from '../../shared/Icon'
import { LazyContent } from '../../shared/LazyContent'
import { PageHeading } from '../../shared/PageHeading'
import { VisualKeyboard } from '../../shared/VisualKeyboard'
import type { CaretStyle, TypingFont } from '../display/themes'
import { comparableResults } from '../progress/history'
import type { Result } from '../progress/history'
import { TypingInput } from './TypingInput'
import { configLabel, DURATIONS, WORD_COUNTS } from './testConfig'
import type { PracticeOptions, TestConfig } from './testConfig'
import type { useTypingTest } from './useTypingTest'
import './practice.css'

const TypingResults = lazy(() =>
  import('./TypingResults').then((module) => ({ default: module.TypingResults })),
)

const MODES = [
  { id: 'time', label: 'Time', icon: <Icon name="clock" size={15} /> },
  { id: 'words', label: 'Words', icon: <span className="mode-symbol">A</span> },
  { id: 'quote', label: 'Quote', icon: <span className="mode-symbol quote-symbol">“</span> },
] as const

export function PracticePage({
  options,
  onOptionsChange,
  test,
  history,
  caretStyle,
  typingFont,
  onViewProgress,
}: {
  options: PracticeOptions
  onOptionsChange: (changes: Partial<PracticeOptions>) => void
  test: ReturnType<typeof useTypingTest>
  history: Result[]
  caretStyle: CaretStyle
  typingFont: TypingFont
  onViewProgress: (config?: TestConfig) => void
}) {
  const { mode, duration, wordCount } = options
  const {
    status,
    elapsed,
    alignment,
    passage,
    wpm,
    accuracy,
    notice,
    lastKey,
    focused,
    restart,
    config,
  } = test
  const finished = status === 'finished'
  const running = status === 'running'
  const isTimed = mode === 'time'
  const goal = mode === 'quote' ? passage.split(' ').length : wordCount
  const { completedWords, cursor } = alignment
  const progress = finished ? 100 : (isTimed ? elapsed / duration : cursor / passage.length) * 100
  const { hasMatchingHistory, best } = useMemo(() => {
    const matches = comparableResults(history, config)
    return {
      hasMatchingHistory: matches.length > 0,
      best: matches.reduce((max, result) => Math.max(max, result.wpm), 0),
    }
  }, [history, config])

  return (
    <>
      <PageHeading
        eyebrow="FIND YOUR FLOW"
        title={
          <>
            Small keystrokes.
            <br className="mobile-break" /> Big progress
          </>
        }
        description="A quiet place to clear your mind and let your fingers do the talking."
        decoration={
          <div className="heading-stamp" aria-hidden="true">
            <Icon name="keyboard" size={39} />
            <span>one word at a time</span>
            <i>✦</i>
          </div>
        }
        tourTarget="practice"
      />

      <section className="practice-section" aria-label="Typing practice">
        <PracticeSettings options={options} onChange={onOptionsChange} />
        <div className={`typing-card ${finished ? 'is-finished' : ''}`}>
          <div className="test-topline">
            <span className="language-label">
              <span className="language-dot" /> English <span className="muted">/</span>{' '}
              {mode === 'quote' ? 'a little wisdom' : 'everyday words'}
            </span>
            <span className={`test-state ${running ? 'running' : ''}`}>
              <span />
              {finished ? 'Nicely done' : running ? 'In the flow' : 'Ready when you are'}
            </span>
          </div>
          <div className="live-stats">
            <div className="timer-stat">
              <span className="stat-number">
                {isTimed ? Math.max(0, Math.ceil(duration - elapsed)) : completedWords}
                <span>{isTimed ? 's' : ` / ${goal}`}</span>
              </span>
              <span className="stat-caption">{isTimed ? 'time remaining' : 'words completed'}</span>
            </div>
            <div className="mini-stat">
              <Icon name="zap" size={16} />
              <strong>{wpm}</strong>
              <span>wpm</span>
            </div>
            <div className="mini-stat">
              <Icon name="target" size={16} />
              <strong>
                {accuracy}
                <small>%</small>
              </strong>
              <span>accuracy</span>
            </div>
            <div className="test-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          {finished ? (
            <LazyContent>
              <TypingResults
                test={test}
                history={history}
                onNewTest={() => restart()}
                onRetry={() => restart(true, true)}
                onViewProgress={() => onViewProgress()}
              />
            </LazyContent>
          ) : (
            <TypingInput
              alignment={alignment}
              passage={passage}
              focused={focused}
              running={running}
              caretStyle={caretStyle}
              typingFont={typingFont}
              inputProps={test.inputProps}
            />
          )}

          <div className="test-bottomline">
            <span id="typing-instructions">
              {notice ||
                (finished
                  ? 'Result saved on this device when browser storage is available.'
                  : running
                    ? 'Stay relaxed. Accuracy comes before speed.'
                    : 'The timer starts with your first keystroke.')}
            </span>
            <button
              className="restart-button"
              onClick={() => restart()}
              aria-label="Restart typing test"
              title="Restart (Escape)"
            >
              <Icon name="reset" size={17} />
              <span>Restart</span>
              <kbd>esc</kbd>
            </button>
          </div>
        </div>
        <div className="under-test">
          <span>
            <span className="tiny-dot" /> A little focus goes a long way.
          </span>
          <span>
            <kbd>esc</kbd> restart test
          </span>
        </div>
      </section>

      <VisualKeyboard activeKey={focused ? lastKey : ''} />

      <section className="bottom-cards">
        <div className="tip-card">
          <span className="card-icon">
            <Icon name="sun" size={22} />
          </span>
          <div>
            <div className="card-eyebrow">A GENTLE REMINDER</div>
            <h3>Slow is smooth. Smooth is fast.</h3>
            <p>Focus on getting it right. Speed will find its way.</p>
          </div>
        </div>
        <button className="personal-best" onClick={() => onViewProgress(config)}>
          <span className="card-icon">
            <Icon name="award" size={22} />
          </span>
          <div>
            <div className="card-eyebrow">BEST WITH THESE SETTINGS</div>
            <h3>
              {hasMatchingHistory ? (
                <>
                  {best} <span>words per minute</span>
                </>
              ) : (
                'Your story starts here'
              )}
            </h3>
            <p className="config-description">{configLabel(config)}</p>
          </div>
          <Icon name="arrow" size={19} />
        </button>
      </section>
    </>
  )
}

function PracticeSettings({
  options: { mode, duration, wordCount, punctuation, numbers },
  onChange,
}: {
  options: PracticeOptions
  onChange: (changes: Partial<PracticeOptions>) => void
}) {
  const isTimed = mode === 'time'
  return (
    <div className="practice-settings" data-tour="practice-settings">
      <div className="segmented" aria-label="Practice mode">
        {MODES.map(({ id, label, icon }) => (
          <button
            key={id}
            aria-label={label}
            aria-pressed={mode === id}
            className={mode === id ? 'selected' : ''}
            onClick={() => onChange({ mode: id })}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>
      <span className="settings-divider" />
      <div className="duration-options" aria-label={isTimed ? 'Test duration' : 'Word count'}>
        {mode === 'quote' ? (
          <span className="quote-label">A little inspiration</span>
        ) : (
          (isTimed ? DURATIONS : WORD_COUNTS).map((value) => {
            const selected = (isTimed ? duration : wordCount) === value
            return (
              <button
                key={value}
                aria-pressed={selected}
                className={selected ? 'selected' : ''}
                onClick={() => onChange(isTimed ? { duration: value } : { wordCount: value })}
              >
                {value}
                {isTimed && <span>s</span>}
              </button>
            )
          })
        )}
      </div>
      <div className="text-options">
        <button
          disabled={mode === 'quote'}
          aria-label="Punctuation"
          title="Punctuation"
          aria-pressed={punctuation}
          className={punctuation ? 'enabled' : ''}
          onClick={() => onChange({ punctuation: !punctuation })}
        >
          <b>@</b>
          <span>Punctuation</span>
        </button>
        <button
          disabled={mode === 'quote'}
          aria-label="Numbers"
          title="Numbers"
          aria-pressed={numbers}
          className={numbers ? 'enabled' : ''}
          onClick={() => onChange({ numbers: !numbers })}
        >
          <b>#</b>
          <span>Numbers</span>
        </button>
      </div>
    </div>
  )
}
