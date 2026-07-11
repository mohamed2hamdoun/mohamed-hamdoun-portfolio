import { motion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'
import Section from '../components/Section'
import SectionHeading from '../components/SectionHeading'
import TimelineItem from '../components/TimelineItem'
import { timeline } from '../data/timelineData'
import { usePanelScrollRef } from '../store/panelScrollContext'

export default function Journey() {
  const lineRef = useRef<HTMLDivElement>(null)
  // the timeline scrolls inside the section panel now, not the page
  const panelScrollRef = usePanelScrollRef()

  // the glowing line grows as you scroll through the timeline
  const { scrollYProgress } = useScroll({
    target: lineRef,
    container: panelScrollRef ?? undefined,
    offset: ['start 65%', 'end 70%'],
  })
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })

  return (
    <Section className="bg-grid">
      <SectionHeading
        eyebrow="Journey"
        title="From the edit bay to the lab"
        align="center"
      />

      <div ref={lineRef} className="relative mx-auto max-w-4xl">
        {/* static faint rail */}
        <div
          aria-hidden
          className="absolute top-1 bottom-1 left-[13px] w-px bg-white/8 md:left-1/2 md:-translate-x-1/2"
        />
        {/* animated glowing rail */}
        <motion.div
          aria-hidden
          style={{ scaleY }}
          className="absolute top-1 bottom-1 left-[13px] w-px origin-top bg-gradient-to-b from-accent via-accent to-violet shadow-[0_0_12px_rgba(34,211,238,0.6)] md:left-1/2 md:-translate-x-1/2"
        />
        {/* data stream flowing down the rail */}
        <div
          aria-hidden
          className="animate-stream absolute top-1 bottom-1 left-[12px] w-[3px] opacity-60 md:left-1/2 md:-translate-x-1/2"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0 14px, rgba(103,232,249,0.85) 14px 20px)',
          }}
        />

        {timeline.map((entry, i) => (
          <TimelineItem key={entry.id} entry={entry} order={i} />
        ))}
      </div>
    </Section>
  )
}
