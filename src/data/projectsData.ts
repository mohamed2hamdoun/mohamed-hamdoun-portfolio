export interface Project {
  id: string
  index: string
  title: string
  description: string
  tags: string[]
  /** PLACEHOLDER — point this at a live demo, repo, or case-study page */
  link: string
  featured?: boolean
  accent: 'cyan' | 'violet'
}

export const projects: Project[] = [
  {
    id: 'ai-healthcare',
    index: '01',
    title: 'AI Healthcare System',
    description:
      'An intelligent healthcare assistant concept that combines medical APIs with AI-driven explanations, helping users understand medication and treatment information safely and clearly.',
    tags: ['Python', 'LLMs', 'Medical APIs', 'React'],
    link: '#', // PLACEHOLDER LINK
    featured: true,
    accent: 'cyan',
  },
  {
    id: 'energy-climate',
    index: '02',
    title: 'Energy & Climate Research',
    description:
      'Research-focused work exploring how machine learning can be applied to energy systems, climate datasets, and long-term sustainability challenges.',
    tags: ['Machine Learning', 'Data Analysis', 'Research'],
    link: '#', // PLACEHOLDER LINK
    accent: 'violet',
  },
  {
    id: 'agentic-os',
    index: '03',
    title: 'Personal Agentic Operating System',
    description:
      'A concept for a local, AI-powered system that organizes study, work, research, fitness, meals, learning history, and personal productivity in one place.',
    tags: ['AI Agents', 'Local-first', 'Automation'],
    link: '#', // PLACEHOLDER LINK
    accent: 'cyan',
  },
  {
    id: '3d-portfolio',
    index: '04',
    title: '3D Interactive Portfolio',
    description:
      'This very website — a real-time 3D experience built with React, Three.js, and motion design to present my work and digital identity.',
    tags: ['React', 'Three.js', 'TypeScript', 'Motion'],
    link: '#', // PLACEHOLDER LINK
    accent: 'violet',
  },
  {
    id: 'cinematic-work',
    index: '05',
    title: 'Video Editing & Cinematic Work',
    description:
      'A creative collection of short-form edits, cinematic sequences, motion graphics, and storytelling-driven editing built over years of practice.',
    tags: ['Premiere Pro', 'After Effects', 'Storytelling'],
    link: '#', // PLACEHOLDER LINK
    accent: 'cyan',
  },
]
