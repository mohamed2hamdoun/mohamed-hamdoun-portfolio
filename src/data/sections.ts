import type { ComponentType } from 'react'
import { BrainIcon, CodeIcon, FilmIcon, MailIcon } from '../components/Icons'

/**
 * The six sections that map 1:1 onto the six faces of the Identity Core
 * cube. "Home" isn't in this list — it's the idle/unopened state of the
 * cube itself, not a face.
 */
export type SectionId = 'about' | 'skills' | 'projects' | 'research' | 'journey' | 'contact'

export interface SectionMeta {
  id: SectionId
  label: string
  eyebrow: string
  /** which cube face this section opens from, in local (unrotated) cube space */
  face: [number, number, number]
  Icon: ComponentType<{ className?: string }>
  /** this face's accent color — hex, used for its edge glow, hover tint, and panel theme */
  accent: string
}

export const SECTIONS: SectionMeta[] = [
  { id: 'projects', label: 'Projects', eyebrow: 'Selected Work', face: [0, 0, 1], Icon: CodeIcon, accent: '#22d3ee' },
  { id: 'about', label: 'About', eyebrow: 'Identity', face: [0, 1, 0], Icon: BrainIcon, accent: '#2dd4bf' },
  { id: 'skills', label: 'Skills', eyebrow: 'Modules', face: [1, 0, 0], Icon: CodeIcon, accent: '#60a5fa' },
  { id: 'research', label: 'Research', eyebrow: 'Interface', face: [0, 0, -1], Icon: BrainIcon, accent: '#22d3ee' },
  { id: 'journey', label: 'Journey', eyebrow: 'Timeline', face: [-1, 0, 0], Icon: FilmIcon, accent: '#60a5fa' },
  { id: 'contact', label: 'Contact', eyebrow: 'Reach Out', face: [0, -1, 0], Icon: MailIcon, accent: '#8b5cf6' },
]

export const SECTION_IDS = SECTIONS.map((s) => s.id)

export const navLinks = [{ label: 'Home', id: null as SectionId | null }, ...SECTIONS.map((s) => ({ label: s.label, id: s.id }))]
