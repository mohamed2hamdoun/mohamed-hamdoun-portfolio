import { createContext, useContext, type RefObject } from 'react'

/**
 * The open section panel scrolls internally (it's a fixed-height overlay,
 * not the page). Sections that need scroll-linked motion — currently just
 * Journey's timeline rail — read this ref instead of tracking window scroll.
 */
export const PanelScrollContext = createContext<RefObject<HTMLDivElement | null> | null>(null)

export function usePanelScrollRef() {
  return useContext(PanelScrollContext)
}
