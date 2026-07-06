import type { ReactNode } from 'react'

interface SectionProps {
  id: string
  children: ReactNode
  className?: string
}

/** Standard section wrapper: anchor id + consistent vertical rhythm. */
export default function Section({ id, children, className = '' }: SectionProps) {
  return (
    <section id={id} className={`relative px-6 py-28 sm:px-10 md:py-36 lg:px-16 ${className}`}>
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  )
}
