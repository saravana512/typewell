import type { ReactNode } from 'react'

export function PageHeading({ eyebrow, title, description, decoration }: {
  eyebrow: string
  title: ReactNode
  description: string
  decoration?: ReactNode
}) {
  return (
    <section className="page-heading">
      <div><div className="eyebrow"><span /> {eyebrow}</div><h1>{title}<span>.</span></h1><p>{description}</p></div>
      {decoration}
    </section>
  )
}
