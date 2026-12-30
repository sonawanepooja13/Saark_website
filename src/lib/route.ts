import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/** Pages live at #/product/<id>, #/projects and #/about, so they can be linked to and need no server rules. */
export const productHref = (id: string) => `#/product/${id}`
const parse = () => /^#\/(product\/[\w-]+|projects|about)$/.exec(location.hash)?.[1] ?? ''
let now = parse(), back = 0
const subs = new Set<() => void>()
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches



function change() {
  const next = parse(); if (next === now) return
  const swap = () => {
    if (!now && next) back = homeY
    now = next; flushSync(() => subs.forEach((f) => f()))
    const at = !next && location.hash.length > 1 && !location.hash.startsWith('#/') ? document.getElementById(location.hash.slice(1)) : null
    if (at) at.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: next ? 0 : back, behavior: 'instant' })
  }
  if (document.startViewTransition && motion()) document.startViewTransition(swap); else swap()
}
// The browser may move the page before `hashchange` arrives, so the homepage position is kept as it scrolls.
let homeY = 0
if (typeof window !== 'undefined') {
  history.scrollRestoration = 'manual'
  addEventListener('hashchange', change)
  addEventListener('scroll', () => { if (!now && !parse()) homeY = scrollY }, { passive: true })
}
/** Opens a product page. The clicked picture grows into the stage of that page. */
export function openProductPage(id: string, from?: Element | null) {
  const pic = from as HTMLElement | null
  if (pic && motion()) { pic.style.viewTransitionName = 'product'; setTimeout(() => { pic.style.viewTransitionName = '' }, 1200) }
  location.hash = `/product/${id}`
}
/** '' on the homepage, 'product/<id>', 'projects' or 'about' on a page. */
export const useRoute = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => now)
