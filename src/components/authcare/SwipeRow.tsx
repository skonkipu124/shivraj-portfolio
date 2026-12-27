import type { ReactNode } from 'react'
import { useMedia } from '../../lib/useMedia'

/** A grid on larger screens. On phones it becomes a row to swipe, so long sets of pictures don't bury the story. */
export default function SwipeRow({ label, cols, children }: { label: string; cols: string; children: ReactNode }) {
  const swipes = useMedia('(max-width: 639px)')
  return (
    <ul
      aria-label={label}
      tabIndex={swipes ? 0 : undefined} // a stop for the arrow keys, only where there is something to scroll
      className={`-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:gap-x-5 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 ${cols}`}
    >
      {children}
    </ul>
  )
}

/** Width of one item in the swipe row. The next one peeks in, to show there is more. */
export const SWIPE_ITEM = 'w-[82%] shrink-0 snap-start sm:w-auto'
