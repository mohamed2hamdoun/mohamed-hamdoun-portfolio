import { site } from '../data/siteConfig'

/** A thin fixed status bar — there's no page to scroll to a footer anymore. */
export default function Footer() {
  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-white/5 bg-void/40 px-6 py-2.5 backdrop-blur-sm sm:px-10">
      <p className="font-display text-xs font-semibold tracking-tight">
        MH<span className="text-accent">.</span>
        <span className="ml-2 font-body font-normal text-ghost/70">
          © {new Date().getFullYear()} {site.name}
        </span>
      </p>
      <p className="hidden font-mono text-[10px] tracking-wide text-ghost/50 sm:block">
        {site.location} · Drag the core to explore
      </p>
    </footer>
  )
}
