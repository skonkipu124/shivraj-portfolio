import { CircleCheck, CircleX } from 'lucide-react'
import { useId, useState } from 'react'

const LAB_LIMIT = 90
const MIN_CONFIDENCE = 80

/** The app's own checks for a faxed lab result, in the order it runs them (bindBlocker in src/state/reducer.js). */
function blocker({ age, confidence, verified, rightPatient }: { age: number; confidence: number; verified: boolean; rightPatient: boolean }) {
  if (confidence < MIN_CONFIDENCE && !verified) return 'Low OCR confidence. Mark this fax verified first.'
  if (!rightPatient) return 'Patient name does not match this patient.'
  if (age > LAB_LIMIT) return `Lab must be dated within the last ${LAB_LIMIT} days.`
  return null
}

function Slider({ label, value, text, max, min = 0, onChange }: { label: string; value: number; text: string; min?: number; max: number; onChange: (n: number) => void }) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[15px]">
        <label htmlFor={id} className="font-medium text-ink">{label}</label>
        <span className="tabular-nums text-body">{text}</span>
      </div>
      <input id={id} type="range" min={min} max={max} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 block h-11 w-full cursor-pointer" style={{ accentColor: 'rgb(var(--c-teal))' }} />
    </div>
  )
}

function Check({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className={`flex min-h-[44px] items-center gap-3 text-[15px] ${disabled ? 'text-muted' : 'cursor-pointer text-ink'}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5" style={{ accentColor: 'rgb(var(--c-teal))' }} />
      {label}
    </label>
  )
}

/** Change the fax and see whether AuthCare would accept it as proof. */
export default function EvidenceCheck() {
  const [age, setAge] = useState(177)
  const [confidence, setConfidence] = useState(96)
  const [verified, setVerified] = useState(false)
  const [rightPatient, setRightPatient] = useState(true)
  const why = blocker({ age, confidence, verified, rightPatient })
  const clear = confidence >= MIN_CONFIDENCE
  return (
    <div className="card grid overflow-hidden lg:grid-cols-2">
      <div className="space-y-3 p-5 sm:p-7">
        <Slider label="Age of the lab result" value={age} max={200} text={`${age} ${age === 1 ? 'day' : 'days'}`} onChange={setAge} />
        <Slider label="How sure the scan is" value={confidence} min={40} max={100} text={`${confidence}%`} onChange={setConfidence} />
        <Check label="The name matches the patient" checked={rightPatient} onChange={setRightPatient} />
        <Check label={clear ? 'Staff check not needed at 80% or more' : 'Staff checked it against the page'} checked={!clear && verified} disabled={clear} onChange={setVerified} />
      </div>
      <div className="glass-deep flex flex-col justify-center border-t border-line bg-subtle p-5 sm:p-7 lg:border-l lg:border-t-0" role="status">
        <p className={`flex items-center gap-2.5 text-[20px] font-bold ${why ? 'text-danger' : 'text-ok'}`}>
          {why ? <CircleX size={24} aria-hidden /> : <CircleCheck size={24} aria-hidden />}
          {why ? 'Can’t be attached' : 'Can be attached'}
        </p>
        <p className="mt-2 min-h-[3.3em] text-[16px] text-ink">{why ?? 'The HbA1c criterion changes to Met. The provider can now be asked to sign.'}</p>
      </div>
    </div>
  )
}
