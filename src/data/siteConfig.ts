/**
 * Central place for personal info and links.
 * ── EDIT ME: replace the placeholder links/email with your real ones. ──
 */
export const site = {
  name: 'Mohamed Hamdoun',
  role: 'AI Student, Researcher & Creative Technologist',
  tagline:
    'I build intelligent systems, cinematic digital experiences, and research-driven solutions.',
  location: 'United Arab Emirates',

  // PLACEHOLDER LINKS — swap these for your real profiles
  email: 'mohamed2hamdoun@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mohamed-hamdoun/',
  github: 'https://github.com/mohamed2hamdoun/',
  youtube: 'https://www.youtube.com/@mohamed_tech1',
} as const

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Contact', href: '#contact' },
] as const
