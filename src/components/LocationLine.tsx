import { MapPin } from 'lucide-react'
import { SITE } from '../config'

/** Home base and the work setups on offer, on one line (two on phones, and on wide screens with `split`). */
export default function LocationLine({ className = '', split = false }: { className?: string; split?: boolean }) {
  return (
    <p className={`text-[15px] text-muted ${className}`}>
      <MapPin size={16} className="mr-1.5 inline-block align-[-2px] text-teal" aria-hidden />
      {SITE.location}
      {SITE.workPreference && (
        <>
          <span className={`hidden sm:inline ${split ? 'lg:hidden' : ''}`}> · </span>
          <span className={`block sm:inline ${split ? 'lg:block lg:pl-[22px]' : ''}`}>{SITE.workPreference}</span>
        </>
      )}
    </p>
  )
}
