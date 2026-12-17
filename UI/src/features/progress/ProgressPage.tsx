import type { ReactNode } from 'react'
import { Icon } from '../../shared/Icon'
import type { IconName } from '../../shared/Icon'
import { PageHeading } from '../../shared/PageHeading'
import ProgressChart from '../../shared/ProgressChart'
import { configKey, configLabel } from '../practice/testConfig'
import { comparableResults, personalBests } from './history'
import type { Result } from './history'
import './progress.css'

export function ProgressPage({ history, filter, onFilterChange, onPractice }: {
  history: Result[]
  filter: string
  onFilterChange: (value: string) => void
  onPractice: () => void
}) {
  const records = personalBests(history)
  const selected = records.find(result => result.config && configKey(result.config) === filter)?.config ?? records[0]?.config
  const filtered = selected ? comparableResults(history, selected) : []
  const trend = filtered.slice(0, 20).reverse()
  const best = Math.max(0, ...filtered.map(result => result.wpm))
  const minutes = Math.round(history.reduce((total, result) => total + result.seconds, 0) / 60)

  return <>
    <PageHeading eyebrow="EVERY SESSION COUNTS" title="Look how far you've come"
      description="Your last 100 tests, saved right here in this browser. Totals cover retained history only." />
    <div className="progress-controls">
      <label htmlFor="progress-config">Compare matching tests</label>
      <select id="progress-config" value={selected ? configKey(selected) : ''} onChange={event => onFilterChange(event.target.value)} disabled={!records.length}>
        {!records.length && <option value="">Complete a new test to start comparing</option>}
        {records.map(result => result.config && <option key={configKey(result.config)} value={configKey(result.config)}>{configLabel(result.config)}</option>)}
      </select>
    </div>
    <div className="summary-grid">
      <Summary icon="award" label="Best in selected group" value={best} unit="wpm" />
      <Summary icon="keyboard" label="Saved tests" value={history.length} unit="sessions" />
      <Summary icon="clock" label="Saved practice time" value={minutes} unit="minutes" />
    </div>
    <section className="progress-charts" aria-label="Trends for matching tests">
      <ProgressChart title="Speed over time" points={trend.map((result, index) => ({ x: index, y: result.wpm, label: new Date(result.date).toLocaleString() }))} unit="WPM" startLabel="Older" endLabel="Latest" />
      <ProgressChart title="Accuracy over time" points={trend.map((result, index) => ({ x: index, y: result.accuracy, label: new Date(result.date).toLocaleString() }))} unit="%" maximum={100} startLabel="Older" endLabel="Latest" />
    </section>
    <p className="progress-note">Trends show up to 20 recent tests with identical settings. Quotes are compared only with the same quote. Older results without settings stay in history but are excluded from comparisons.</p>
    {!!records.length && <HistoryCard title="Your personal bests" caption="One record per configuration · saved history" className="records-card">
      <ResultsTable columns={['Test configuration', 'Speed', 'Accuracy']}>
        {records.map(result => result.config && <tr key={configKey(result.config)}>
          <td className="configuration-cell">{configLabel(result.config)}</td>
          <td><strong>{result.wpm}</strong> wpm</td><td>{result.accuracy}%</td>
        </tr>)}
      </ResultsTable>
    </HistoryCard>}
    <HistoryCard title="Your recent sessions" caption="Last 100 tests · this device">
      {history.length ? (
        <ResultsTable columns={['Date', 'Configuration', 'Speed', 'Accuracy', 'Duration']}>
          {history.map(result => <tr key={result.id}>
            <td>{new Date(result.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
            <td className="configuration-cell">{result.config ? configLabel(result.config) : `${result.mode} · original settings unavailable`}</td>
            <td><strong>{result.wpm}</strong> wpm</td><td>{result.accuracy}%</td><td>{Math.round(result.seconds)}s</td>
          </tr>)}
        </ResultsTable>
      ) : (
        <div className="empty-state"><Icon name="chart" size={36} /><h3>A fresh start looks good on you.</h3>
          <p>Complete your first typing test and watch your progress grow.</p>
          <button className="primary-button" onClick={onPractice}>Let's practice <Icon name="arrow" size={17} /></button>
        </div>
      )}
    </HistoryCard>
  </>
}

function Summary({ icon, label, value, unit }: { icon: IconName; label: string; value: number; unit: string }) {
  return <div className="summary-card"><span className="card-icon"><Icon name={icon} /></span><p>{label}</p><strong>{value} <span>{unit}</span></strong></div>
}

function HistoryCard({ title, caption, className = '', children }: {
  title: string
  caption: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`history-card ${className}`}>
      <div className="section-title"><h2>{title}</h2><span>{caption}</span></div>
      {children}
    </section>
  )
}

function ResultsTable({ columns, children }: { columns: string[]; children: ReactNode }) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
