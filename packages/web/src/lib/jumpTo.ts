/** How long the landing highlight stays on; matches `jumpflash` in global.css. */
const FLASH_MS = 1800

/**
 * Scroll to the element marked `data-jump="<anchor>"` and briefly highlight it, so a
 * header tile shows exactly where its number came from. Anchors are tried in order:
 * list the cell first, then its panel, for when the cell isn't rendered (no data).
 */
export function jumpTo(...anchors: string[]) {
  const target = anchors
    .map((a) => document.querySelector<HTMLElement>(`[data-jump="${a}"]`))
    .find((el) => el != null)
  if (!target) return

  // On phones the cell may be inside a closed CollapsiblePanel: press its header.
  const closed = target.closest('[data-collapsed="true"]')
  if (closed?.previousElementSibling instanceof HTMLElement) {
    closed.previousElementSibling.click()
  }

  // Positioned by hand: scrollIntoView would also scroll the panels' own
  // overflow-hidden boxes, shifting their content.
  const rect = target.getBoundingClientRect()
  const inset = Math.max(24, (window.innerHeight - rect.height) / 2)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: window.scrollY + rect.top - inset,
    behavior: reduced ? 'auto' : 'smooth',
  })

  target.tabIndex = -1
  target.focus({ preventScroll: true })
  target.setAttribute('data-jumped', '')
  window.setTimeout(() => target.removeAttribute('data-jumped'), FLASH_MS)
}
