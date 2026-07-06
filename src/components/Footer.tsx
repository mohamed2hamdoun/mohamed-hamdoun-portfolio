import { site } from '../data/siteConfig'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="font-display text-sm font-semibold tracking-tight">
          MH<span className="text-accent">.</span>
          <span className="ml-3 font-body font-normal text-ghost">
            © {new Date().getFullYear()} {site.name}
          </span>
        </p>
        <p className="font-mono text-xs tracking-wide text-ghost/70">
          Designed & built with React · Three.js · {site.location}
        </p>
      </div>
    </footer>
  )
}
