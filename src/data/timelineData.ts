export interface TimelineEntry {
  id: string
  phase: string
  title: string
  description: string
  future?: boolean
}

export const timeline: TimelineEntry[] = [
  {
    id: 'origins',
    phase: 'Origins',
    title: 'First contact with technology & editing',
    description:
      'Started experimenting with computers, software, and video editing — discovering that building and storytelling could be the same craft.',
  },
  {
    id: 'creative-years',
    phase: 'Creative Years',
    title: 'Creative projects & YouTube content',
    description:
      'Produced edits, motion graphics, and YouTube content — years of hands-on practice in pacing, narrative, and visual polish.',
  },
  {
    id: 'university',
    phase: 'University',
    title: 'Entered AI / Computer Science studies',
    description:
      'Began formal studies in Artificial Intelligence and Computer Science in the UAE, grounding creative instinct in real engineering.',
  },
  {
    id: 'research',
    phase: 'Research',
    title: 'Started research-focused work',
    description:
      'Moved into research-driven projects around healthcare AI, energy systems, and climate data — learning to think and write academically.',
  },
  {
    id: 'now',
    phase: 'Now',
    title: 'Building AI systems & interactive experiences',
    description:
      'Currently building AI-powered systems and interactive 3D web experiences, combining every discipline picked up along the way.',
  },
  {
    id: 'future',
    phase: 'Next',
    title: 'AI researcher & creative technologist',
    description:
      'The goal: become a strong AI researcher and creative technologist whose work is both scientifically rigorous and visually unforgettable.',
    future: true,
  },
]
