import { Check, Folder, FolderX, Play, Printer, RotateCcw, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { COURIERS, PAID_ORDERS, type Courier } from '../../data/automation'
import BrowserFrame from '../BrowserFrame'

type Phase = 'filing' | 'running' | 'done'

/** Recreates the staff side: file each paid receipt under a courier, then run every folder at once. Orders are invented. */
export default function CourierButtonDemo() {
  const [filed, setFiled] = useState<Record<string, Courier>>({})
  const [selected, setSelected] = useState(PAID_ORDERS[0].id)
  const [phase, setPhase] = useState<Phase>('filing')

  useEffect(() => {
    if (phase !== 'running') return
    const t = window.setTimeout(() => setPhase('done'), 1600)
    return () => window.clearTimeout(t)
  }, [phase])

  const saved = PAID_ORDERS.filter((o) => filed[o.id])
  const slips = saved.filter((o) => o.readable)
  const failed = saved.filter((o) => !o.readable)
  const sel = PAID_ORDERS.find((o) => o.id === selected)!

  const file = (courier: Courier) => {
    const next = { ...filed, [selected]: courier }
    setFiled(next)
    const following = PAID_ORDERS.find((o) => !next[o.id])
    if (following) setSelected(following.id)
  }
  const reset = () => {
    setFiled({})
    setSelected(PAID_ORDERS[0].id)
    setPhase('filing')
  }

  const orderStatus = (id: string, readable: boolean) => {
    if (!filed[id]) return 'Paid'
    if (phase !== 'done') return `Saved to ${filed[id]}`
    return readable ? 'Slip ready' : 'Not processed'
  }

  return (
    <div className="card p-3 sm:p-5">
      <BrowserFrame title="Nimble · Paid orders" badge="Sample orders">
        <div className="grid gap-4 bg-well p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h3 className="text-[16.5px] font-semibold">1. Pick a courier for each order</h3>
            <ul className="mt-3 space-y-2">
              {PAID_ORDERS.map((o) => {
                const on = phase === 'filing' && selected === o.id
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      disabled={phase !== 'filing'}
                      aria-pressed={on}
                      onClick={() => setSelected(o.id)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-lg border bg-surface px-3.5 text-left transition-colors ${
                        on ? 'border-teal ring-1 ring-teal' : 'border-line enabled:hover:border-teal'
                      }`}
                    >
                      <span>
                        <span className="block text-[14px] font-medium leading-tight text-ink">{o.id}</span>
                        <span className="text-[13px] text-muted">{o.area}</span>
                      </span>
                      <span
                        className={`text-right text-[13px] font-medium ${
                          phase === 'done' && filed[o.id] && !o.readable ? 'text-danger' : filed[o.id] ? 'text-teal' : 'text-muted'
                        }`}
                      >
                        {orderStatus(o.id, o.readable)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mt-3 rounded-lg border border-teal-line bg-teal-tint p-3.5" role="group" aria-label={`Courier for ${sel.id}`}>
              <p className="flex items-center gap-2 text-[14px] font-medium text-ink">
                <Send size={15} className="text-teal" aria-hidden /> Send {sel.id} with
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {COURIERS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={phase !== 'filing'}
                    onClick={() => file(c)}
                    className="min-h-[44px] rounded-lg border border-line bg-surface text-[14px] font-semibold text-ink transition-colors enabled:hover:border-teal enabled:hover:text-teal disabled:opacity-50"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[16.5px] font-semibold">2. Run every folder at once</h3>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {COURIERS.map((c) => (
                <li key={c} className="rounded-lg border border-line bg-surface p-3">
                  <Folder size={18} className="text-teal" aria-hidden />
                  <span className="mt-1.5 block text-[14px] font-medium leading-tight text-ink">{c}</span>
                  <span className="text-[13px] text-muted">{saved.filter((o) => filed[o.id] === c).length} saved</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              disabled={phase === 'running' || saved.length === 0}
              onClick={() => (phase === 'done' ? reset() : setPhase('running'))}
              className="mt-3 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-teal px-5 text-[15px] font-semibold text-on-teal transition-colors enabled:hover:bg-teal-hover disabled:opacity-50"
            >
              {phase === 'done' ? <RotateCcw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
              {phase === 'filing' ? 'Run' : phase === 'running' ? 'Creating slips…' : 'Start again'}
            </button>

            <div className="mt-3 flex-1 rounded-lg border border-line bg-surface p-4" aria-live="polite">
              {phase !== 'done' ? (
                <p className="text-[14.5px]">
                  {saved.length === 0 ? 'Choose a courier and the receipt is saved to that folder.' : `${saved.length} of ${PAID_ORDERS.length} receipts saved.`}
                </p>
              ) : (
                <div className="space-y-2.5 text-[14.5px]">
                  <p className="flex items-center gap-2 text-ink">
                    <Printer size={16} className="shrink-0 text-teal" aria-hidden /> Receipts saved: {saved.length}. Slips ready: {slips.length}.
                  </p>
                  {failed.length > 0 ? (
                    <p className="flex items-start gap-2 text-ink">
                      <FolderX size={16} className="mt-1 shrink-0 text-danger" aria-hidden />
                      <span>The counts don’t match, so one receipt needs a person. {failed[0].id} is waiting in the “not processed” folder.</span>
                    </p>
                  ) : (
                    <p className="flex items-center gap-2 text-ink">
                      <Check size={16} className="shrink-0 text-teal" aria-hidden /> The counts match. Nothing is missing.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </BrowserFrame>
    </div>
  )
}
