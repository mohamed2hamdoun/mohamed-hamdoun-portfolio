import type { ReactNode } from 'react'

interface SectionProps {
  children: ReactNode
  className?: string
}

/** Standard panel-content wrapper: consistent max-width and padding inside a SectionPanel. */
export default function Section({ children, className = '' }: SectionProps) {
  return (
    <section className={`relative px-6 pt-10 pb-20 sm:px-10 md:pt-14 md:pb-28 lg:px-16 ${className}`}>
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </section>
  )
}
