import { useId } from 'react'
import './chart.css'

export type ChartPoint = { x: number; y: number; label: string }

export default function ProgressChart({ title, points, unit, startLabel, endLabel, maximum }: {
  title: string
  points: ChartPoint[]
  unit: string
  startLabel: string
  endLabel: string
  maximum?: number
}) {
  const id = useId()
  const ceiling = maximum ?? Math.max(10, Math.ceil(Math.max(0, ...points.map(point => point.y)) / 10) * 10)
  const minX = points[0]?.x ?? 0
  const maxX = points[points.length - 1]?.x ?? 1
  const coordinates = points.map(point => ({
    ...point,
    left: points.length === 1 ? 300 : 40 + (point.x - minX) / Math.max(1, maxX - minX) * 540,
    top: 154 - point.y / ceiling * 130,
  }))

  return <figure className="trend-chart">
    <figcaption>{title}<span>{unit}</span></figcaption>
    {points.length ? <>
      <svg viewBox="0 0 600 185" role="img" aria-labelledby={`${id}-title ${id}-description`}>
        <title id={`${id}-title`}>{title}</title>
        <desc id={`${id}-description`}>{points.map(point => `${point.label}: ${point.y} ${unit}`).join('; ')}</desc>
        {[0, 0.5, 1].map(fraction => <g key={fraction}>
          <line className="chart-grid" x1="40" x2="580" y1={154 - fraction * 130} y2={154 - fraction * 130} />
          <text x="30" y={158 - fraction * 130} textAnchor="end">{Math.round(ceiling * fraction)}</text>
        </g>)}
        <polyline className="chart-line" points={coordinates.map(point => `${point.left},${point.top}`).join(' ')} />
        {coordinates.map((point, index) => <circle className="chart-point" key={index} cx={point.left} cy={point.top} r="3">
          <title>{point.label}: {point.y} {unit}</title>
        </circle>)}
        <text x="40" y="179">{startLabel}</text>
        <text x="580" y="179" textAnchor="end">{endLabel}</text>
      </svg>
    </> : <p>Complete a test with these settings to start your trend.</p>}
  </figure>
}
