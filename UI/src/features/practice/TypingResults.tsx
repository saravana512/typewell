import { Icon } from '../../shared/Icon'
import ProgressChart from '../../shared/ProgressChart'
import { comparableResults } from '../progress/history'
import type { Result } from '../progress/history'
import type { useTypingTest } from './useTypingTest'

export function TypingResults({
  test: { wpm, accuracy, elapsed, speedPoints, mistakes, correct, finishedResult },
  history,
  onNewTest,
  onRetry,
  onViewProgress,
}: {
  test: Pick<
    ReturnType<typeof useTypingTest>,
    'wpm' | 'accuracy' | 'elapsed' | 'speedPoints' | 'mistakes' | 'correct' | 'finishedResult'
  >
  history: Result[]
  onNewTest: () => void
  onRetry: () => void
  onViewProgress: () => void
}) {
  const previous = finishedResult?.config
    ? comparableResults(history, finishedResult.config)
        .filter((result) => result.id !== finishedResult.id)
        .slice(0, 10)
    : []
  const improvement = previous.length
    ? wpm - Math.round(previous.reduce((sum, result) => sum + result.wpm, 0) / previous.length)
    : null

  return (
    <div className="results" role="status">
      <span className="result-icon">
        <Icon name="check" size={24} />
      </span>
      <h2>That's a little more progress.</h2>
      <p>
        {improvement === null
          ? 'Your first result with these settings. A fresh benchmark.'
          : `${improvement > 0 ? '+' : ''}${improvement} WPM vs your previous ${previous.length} comparable ${previous.length === 1 ? 'test' : 'tests'}.`}
      </p>
      <div className="result-numbers">
        <div>
          <strong>{wpm}</strong>
          <span>words per minute</span>
        </div>
        <div>
          <strong>
            {accuracy}
            <small>%</small>
          </strong>
          <span>accuracy</span>
        </div>
        <div>
          <strong>
            {Math.round(elapsed)}
            <small>s</small>
          </strong>
          <span>time practiced</span>
        </div>
      </div>
      <ProgressChart
        title="Your speed this session"
        points={speedPoints}
        unit="WPM"
        startLabel="Start"
        endLabel={`${elapsed.toFixed(1)}s`}
      />
      <div className="result-feedback">
        <span>
          <strong>{mistakes}</strong> mistyped or skipped characters, including corrected mistakes
        </span>
        <span>
          <strong>{correct}</strong> correct characters in your final text
        </span>
        <p>
          {accuracy >= 98
            ? 'A steady, accurate session. Try a longer test to build endurance.'
            : 'For your next test, slow down a little and aim for 98% accuracy.'}
        </p>
      </div>
      <div className="result-actions">
        <button className="primary-button" onClick={onNewTest}>
          New test <Icon name="arrow" size={17} />
        </button>
        <button className="secondary-button" onClick={onRetry}>
          Retry same text
        </button>
        <button className="secondary-button" onClick={onViewProgress}>
          View progress
        </button>
      </div>
    </div>
  )
}
