import { useState, type ReactNode } from 'react'
import { RECEIPT_FIELDS, type ReceiptField } from '../../data/automation'

type Mode = 'delivery' | 'pickup'

/** A redrawn order receipt beside the courier row it becomes. All values are invented. */
export default function ReceiptParser() {
  const [mode, setMode] = useState<Mode>('delivery')
  const [active, setActive] = useState<ReceiptField>('unit')
  const live = mode === 'delivery'

  const mark = (id: ReceiptField, children: ReactNode) =>
    live ? (
      <mark
        onMouseEnter={() => setActive(id)}
        className={`rounded px-1 transition-colors duration-200 ${active === id ? 'bg-teal text-on-teal' : 'bg-teal-tint text-ink'}`}
      >
        {children}
      </mark>
    ) : (
      <span>{children}</span>
    )

  return (
    <div className="card p-4 short:!px-5 short:!py-3 sm:p-6">
      <div role="group" aria-label="Order type" className="glass-deep inline-flex rounded-full border border-line bg-subtle p-1">
        {(['delivery', 'pickup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-[44px] rounded-full px-4 text-[14px] font-medium transition-colors ${
              mode === m ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            {m === 'delivery' ? 'Delivery order' : 'Pickup order'}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 short:!mt-3 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5 text-[13.5px] leading-relaxed text-body">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <p className="font-semibold text-ink">
                Order # {mark('order', 'SAMPLE-0142')}
              </p>
              <p>Placed by: Patient</p>
            </div>
            <div>
              <p className="font-semibold text-ink">Sample Pharmacy</p>
              <p>1 Example Road</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="font-semibold text-ink">{live ? 'Delivery information' : 'Pickup information'}</p>
              <p>{mark('name', 'Jordan Sample')}</p>
              <p>Date of birth: 01/01/1990</p>
              <p>Phone: {mark('phone', '(301) 555-0142')}</p>
            </div>
            <div>
              <p className="font-semibold text-ink">{live ? 'Deliver to' : 'Patient address'}</p>
              <p>{mark('street', '200 SAMPLE DRIVE')} {mark('unit', '408')}</p>
              <p>{mark('city', 'ROCKVILLE, MD 20850')}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-5 [overflow-wrap:anywhere] border-y border-line py-2.5">
            <span className="font-semibold text-ink">Prescription #</span>
            <span className="font-semibold text-ink">Dispensed medication</span>
            <span className="font-semibold text-ink">Fill #</span>
            <span>{mark('rx', '700123')}</span>
            <span>Sample medication</span>
            <span>0</span>
          </div>
          {live && (
            <div className="mt-4">
              <p className="font-semibold text-ink">Delivery instructions</p>
              <p>{mark('note', 'Leave with front desk')}</p>
            </div>
          )}
        </div>

        {live ? (
          <div>
            <p className="font-semibold text-ink">What the code pulls out</p>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {RECEIPT_FIELDS.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(f.id)}
                    onFocus={() => setActive(f.id)}
                    onClick={() => setActive(f.id)}
                    aria-pressed={active === f.id}
                    className={`grid min-h-[44px] w-full short:!min-h-[40px] grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 px-2 text-left text-[14px] transition-colors ${
                      active === f.id ? 'bg-teal-tint' : ''
                    }`}
                  >
                    <span className="min-w-0 text-muted [overflow-wrap:anywhere]">{f.column}</span>
                    <span className="min-w-0 font-mono text-[13px] text-ink [overflow-wrap:anywhere]">{f.value}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col justify-center">
            <p className="font-display text-[20px] font-semibold tracking-tightest text-ink">Skipped</p>
            <p className="mt-2 max-w-[44ch] text-[15px]">
              The patient is picking this order up, so it doesn’t need a courier. The code moves on to the next receipt.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
