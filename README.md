# Mohamed Hamdoun — 3D Portfolio

A cinematic, interactive 3D portfolio built around the **Identity Core** — a layered, mechanical 3D reactor (glass shell, gyro rings, floating panels, data lattice, fragments) that lives on a fixed full-page canvas and travels, explodes open, and changes mood as you scroll. Built with React, TypeScript, Three.js (React Three Fiber), Framer Motion, and Tailwind CSS v4.

**Interactions**: mouse tilt with layered parallax · hover = parts separate + HUD labels appear · click = pulse + particle burst · scroll = per-section choreography (position, explosion, glow, mood color).

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build (type-checks first)
npm run preview  # preview the production build
```

## Where to edit content

Everything you'd want to change lives in `src/data/`:

| File | Contains |
| --- | --- |
| `siteConfig.ts` | Name, role, tagline, **email + social links (placeholders!)**, nav links |
| `projectsData.ts` | Project cards — titles, descriptions, tags, **links (placeholders!)** |
| `skillsData.ts` | Skill categories and tags |
| `researchData.ts` | Research areas |
| `creativeData.ts` | Creative work cards — **thumbnails & video links (placeholders!)** |
| `timelineData.ts` | Journey timeline entries |

Search the codebase for `PLACEHOLDER` to find every spot that needs a real link or image.

## Structure

```
src/
  components/   Navbar, Button (magnetic), TiltCard, ProjectCard, SkillCard,
                TimelineItem, Section, SectionHeading, Reveal, CountUp, Icons, Footer
  sections/     Hero, About, Skills, Projects, Research, Creative, Journey, Contact
  three/        CoreScene (fixed canvas) · IdentityCore (the layered 3D object)
                · Particles (ambient dust) · scrollState (per-section choreography)
  data/         All editable content
  styles/       Tailwind theme + custom effects (glow borders, spotlight, marquee…)
```

## Notes

- Tune how the core behaves per section in `src/three/scrollState.ts` (position, explosion, glow, mood color, canvas dim — one keyframe row per section).
- The 3D scene is lazy-loaded and automatically drops particle/geometry counts on screens < 768px.
- Animations respect the OS "reduce motion" preference.
- Colors/fonts are defined in `src/styles/index.css` under `@theme`.
