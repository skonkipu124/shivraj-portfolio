import { MapPin } from 'lucide-react'
import { SITE } from '../config'

/** Home base and the work setups on offer, on one line (two on phones, and everywhere with `split`). */
export default function LocationLine({ className = '', split = false }: { className?: string; split?: boolean }) {
  return (
    <p className={`text-muted ${className}`}>
      <MapPin size={16} className="mr-1.5 inline-block align-[-2px] text-teal" aria-hidden />
      {SITE.location}
      {SITE.workPreference && (
        <>
          <span className={`${split ? 'hidden' : 'hidden sm:inline'}`}> · </span>
          <span className={`block ${split ? 'lg:pl-[22px]' : 'sm:inline'}`}>{SITE.workPreference}</span>
        </>
      )}
    </p>
  )
}
