import Reveal from './Reveal'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: SectionHeadingProps) {
  const centered = align === 'center'
  return (
    <div className={`mb-14 md:mb-20 ${centered ? 'text-center' : ''}`}>
      <Reveal>
        <p
          className={`mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-accent uppercase ${
            centered ? 'justify-center' : ''
          }`}
        >
          <span className="inline-block h-px w-8 bg-accent/60" aria-hidden />
          {eyebrow}
          {centered && <span className="inline-block h-px w-8 bg-accent/60" aria-hidden />}
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <h2 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={0.2}>
          <p className={`mt-6 max-w-2xl text-base leading-relaxed text-ghost md:text-lg ${centered ? 'mx-auto' : ''}`}>
            {description}
          </p>
        </Reveal>
      )}
    </div>
  )
}
