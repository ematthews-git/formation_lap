/**
 * Hero photo shown behind the race title and top of the page, keyed by circuit_id.
 *
 * ── To add a photo for a circuit ──
 *   Drop `<name>.webp` in `packages/web/public/`, and add a
 *   `<circuit_id>: { src: '/<name>.webp' }` entry below.
 *
 * ── Circuits without their own photo ──
 *   Fall back to HERO_FALLBACK. Set it to `null` to show no backdrop for them.
 */
export interface Hero {
  src: string
}

const HERO_IMAGES: Record<string, Hero> = {
  silverstone: { src: '/silverstone.webp' },
  spa: { src: '/spa.webp' },
  hungaroring: { src: '/hungary.webp' },
  monza: { src: '/monza.webp' },
  baku: { src: '/baku.webp' },
  singapore: { src: '/singapore.webp' },
  austin: { src: '/austin.webp' },
  abu_dhabi: { src: '/abu-dhabi.webp' },
  las_vegas: { src: '/las_vegas.webp' },
  lusail: { src: '/lusail.webp' }
}

const HERO_FALLBACK: Hero | null = HERO_IMAGES.silverstone

/** The photo for a circuit, or null when there's no backdrop. */
export function resolveHero(circuitId?: string): Hero | null {
  return (circuitId && HERO_IMAGES[circuitId]) || HERO_FALLBACK
}
