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
  email: 'mohamed@example.com',
  linkedin: 'https://linkedin.com/in/your-profile',
  github: 'https://github.com/your-username',
  youtube: 'https://youtube.com/@your-channel',
} as const

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Research', href: '#research' },
  { label: 'Contact', href: '#contact' },
] as const
