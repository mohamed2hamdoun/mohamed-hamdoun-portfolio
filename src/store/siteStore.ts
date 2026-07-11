import { create } from 'zustand'
import type { SectionId } from '../data/sections'

interface SiteState {
  /** null = idle cube at "Home"; otherwise the currently open section panel */
  activeSection: SectionId | null
  /** which cube face the pointer is currently over (for hover highlight/label) */
  hoveredFace: SectionId | null
  /** true while the open/close hinge animation is mid-flight — blocks re-triggering */
  isAnimating: boolean
  openSection: (id: SectionId) => void
  closeSection: () => void
  setHoveredFace: (id: SectionId | null) => void
  setAnimating: (v: boolean) => void
}

/** matches the GSAP fly-open/DOM panel transition duration */
const TRANSITION_MS = 850

export const useSiteStore = create<SiteState>((set, get) => ({
  activeSection: null,
  hoveredFace: null,
  isAnimating: false,
  openSection: (id) => {
    const s = get()
    if (s.isAnimating || s.activeSection === id) return
    set({ activeSection: id, isAnimating: true, hoveredFace: null })
    setTimeout(() => set({ isAnimating: false }), TRANSITION_MS)
  },
  closeSection: () => {
    const s = get()
    if (s.isAnimating || s.activeSection === null) return
    set({ activeSection: null, isAnimating: true })
    setTimeout(() => set({ isAnimating: false }), TRANSITION_MS)
  },
  setHoveredFace: (id) => set({ hoveredFace: id }),
  setAnimating: (v) => set({ isAnimating: v }),
}))
