import { Check, CircleDotDashed, File, Folder, FolderX, Play, Printer, RotateCcw, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { COURIERS, PAID_ORDERS, type Courier } from '../../data/automation'
import BrowserFrame from '../BrowserFrame'

type Phase = 'filing' | 'running' | 'done'

function OrderStatus({ courier, done, readable }: { courier?: Courier; done: boolean; readable: boolean }) {
  if (done && courier && !readable) return <span className="text-right text-[13px] font-medium text-danger">Not processed</span>
  if (courier) return <span className={`text-right text-[13px] font-medium ${done ? 'text-ok' : 'text-teal'}`}>{done ? 'Slip ready' : `Saved · ${courier}`}</span>
  return (
    <span className="inline-flex items-center justify-end gap-1.5 text-[13px] text-body">
      <CircleDotDashed size={14} className="text-warn" aria-hidden /> In progress
    </span>
  )
}

/** Recreates the staff side: file each paid receipt under a courier, then run every folder at once. Orders are invented. */
export default function CourierButtonDemo() {
  const [filed, setFiled] = useState<Record<string, Courier>>({})
  const [selected, setSelected] = useState(PAID_ORDERS[0].id)
  const [menu, setMenu] = useState(false)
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
    setMenu(false)
    setPhase('filing')
  }

  return (
    <div className="card p-3 short:!p-2 sm:p-5">
      <BrowserFrame title="Pharmacy orders · Tasks" badge="Sample orders">
        <div className="grid gap-4 bg-well p-3 short:!p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col">
            <h3 className="text-[16.5px] font-semibold">1. Choose how to send each order</h3>
            <div className="mt-3 flex flex-1 flex-col rounded-lg border border-line bg-surface">
              <ul className="divide-y divide-line">
                {PAID_ORDERS.map((o) => {
                  const on = phase === 'filing' && selected === o.id
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        disabled={phase !== 'filing'}
                        aria-pressed={on}
                        onClick={() => setSelected(o.id)}
                        className={`grid min-h-[64px] short:!min-h-[58px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-3.5 py-2 text-left transition-colors sm:grid-cols-[minmax(0,1fr)_110px_136px] ${
                          on ? 'bg-teal-tint' : 'enabled:hover:bg-subtle'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block text-[14px] font-medium leading-tight text-ink">{o.patient}</span>
                          <span className="text-[13px] text-muted">{o.id}</span>
                        </span>
                        <span className="hidden sm:block">
                          <span className="inline-flex items-center gap-1 rounded bg-[#FCE4EC] px-1.5 py-0.5 text-[12px] font-medium text-[#9D1C4F] dark:bg-[#3D1626] dark:text-[#FF9DBF]">
                            <Truck size={12} aria-hidden /> Delivery
                          </span>
                          <span className="block text-[12px] text-muted">{o.service}</span>
                        </span>
                        <OrderStatus courier={filed[o.id]} done={phase === 'done'} readable={o.readable} />
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-auto flex min-h-[72px] items-center justify-end gap-2.5 border-t border-line p-3">
                {menu && phase === 'filing' ? (
                  <div role="group" aria-label={`How to send ${sel.patient}’s order`} className="grid flex-1 grid-cols-2 gap-1.5">
                    {COURIERS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => file(c)}
                        className="min-h-[44px] rounded-lg border border-line bg-surface text-[14px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                ) : (
                  phase === 'filing' && <p className="flex-1 text-right text-[13.5px] text-muted">Courier or UPS?</p>
                )}
                <button
                  type="button"
                  disabled={phase !== 'filing'}
                  aria-expanded={menu}
                  aria-label="Delivery options"
                  onClick={() => setMenu(!menu)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7A838A] text-white shadow-md transition-colors enabled:hover:bg-[#656D74] disabled:opacity-50"
                >
                  <File size={20} aria-hidden />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-[16.5px] font-semibold">2. Run every folder at once</h3>
            <ul className="mt-3 grid grid-cols-2 gap-2">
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
                  {saved.length === 0 ? 'Press the round button and choose courier or UPS. The receipt is saved to that folder.' : `${saved.length} of ${PAID_ORDERS.length} receipts saved.`}
                </p>
              ) : (
                <div className="space-y-2.5 text-[14.5px]">
                  <p className="flex items-center gap-2 text-ink">
                    <Printer size={16} className="shrink-0 text-teal" aria-hidden /> Receipts saved: {saved.length}. Slips ready: {slips.length}.
                  </p>
                  {failed.length > 0 ? (
                    <p className="flex items-start gap-2 text-ink">
                      <FolderX size={16} className="mt-1 shrink-0 text-danger" aria-hidden />
                      <span>The counts don’t match, so one receipt needs a person. {failed[0].patient}’s receipt is waiting in the “not processed” folder.</span>
                    </p>
                  ) : (
                    <p className="flex items-center gap-2 text-ink">
                      <Check size={16} className="shrink-0 text-ok" aria-hidden /> The counts match. Nothing is missing.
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
