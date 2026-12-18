import type { ReactNode } from 'react'

export function PageHeading({ eyebrow, title, description, decoration, tourTarget }: {
  eyebrow: string
  title: ReactNode
  description: string
  decoration?: ReactNode
  tourTarget?: string
}) {
  return (
    <section className="page-heading" data-tour={tourTarget}>
      <div><div className="eyebrow"><span /> {eyebrow}</div><h1>{title}<span>.</span></h1><p>{description}</p></div>
      {decoration}
    </section>
  )
}
