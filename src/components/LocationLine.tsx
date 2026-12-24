import { MapPin } from 'lucide-react'
import { SITE } from '../config'

/** Home base and the work setups on offer, on one line (two on phones). */
export default function LocationLine({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[15px] text-muted ${className}`}>
      <MapPin size={16} className="mr-1.5 inline-block align-[-2px] text-teal" aria-hidden />
      {SITE.location}
      {SITE.workPreference && (
        <>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">{SITE.workPreference}</span>
        </>
      )}
    </p>
  )
}
