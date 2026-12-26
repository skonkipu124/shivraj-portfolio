import CapricornStars from './CapricornStars'

/**
 * Dark-mode footer: the Capricorn constellation with its name, "The goat" and three words about the sign as a caption
 * below. The caption uses the same type sizes and colors as the text on the other side of the footer: heading, body,
 * small print.
 */
export default function CapricornPoster({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <CapricornStars className="min-h-0 w-full flex-1" />
      <p data-quiet className="foot-sign-name flex items-baseline gap-3">
        <span className="font-display font-bold leading-none tracking-tightest text-ink">Capricorn</span>
        <span className="foot-sign-goat leading-none text-body">The goat</span>
      </p>
      <p data-quiet className="foot-sign-traits flex items-center gap-3 leading-none text-muted">
        <span>Patient</span>
        <span className="h-3.5 w-px bg-line-strong" />
        <span>Independent</span>
        <span className="h-3.5 w-px bg-line-strong" />
        <span>Reliable</span>
      </p>
    </div>
  )
}
