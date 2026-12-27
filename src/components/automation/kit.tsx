import { CircleDotDashed, File, Folder, Play, RotateCcw, Truck } from 'lucide-react'

/* The staff side of the delivery automation. The demo and the design system section both use these parts. */

export type OrderState = 'open' | 'saved' | 'ready' | 'failed'

export function OrderStatus({ state, courier }: { state: OrderState; courier?: string }) {
  if (state === 'failed') return <span className="text-right text-[13px] font-medium text-danger">Not processed</span>
  if (state === 'ready') return <span className="text-right text-[13px] font-medium text-ok">Slip ready</span>
  if (state === 'saved') return <span className="text-right text-[13px] font-medium text-teal">Saved · {courier}</span>
  return (
    <span className="inline-flex items-center justify-end gap-1.5 text-[13px] text-body">
      <CircleDotDashed size={14} className="text-warn" aria-hidden /> In progress
    </span>
  )
}

export function DeliveryTag() {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-[#FCE4EC] px-1.5 py-0.5 text-[12px] font-medium text-[#9D1C4F] dark:bg-[#3D1626] dark:text-[#FF9DBF]">
      <Truck size={12} aria-hidden /> Delivery
    </span>
  )
}

/** One button for each courier. A new courier is one more name in the list. */
export function CourierChoice({ couriers, label, onPick }: { couriers: readonly string[]; label: string; onPick: (courier: string) => void }) {
  return (
    <div role="group" aria-label={label} className="grid flex-1 grid-cols-2 gap-1.5">
      {couriers.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          className="min-h-[44px] rounded-lg border border-line bg-surface text-[14px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"
        >
          {c}
        </button>
      ))}
    </div>
  )
}

export function ReceiptButton({ open, disabled, onClick }: { open: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-expanded={open}
      aria-label="Delivery options"
      onClick={onClick}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7A838A] text-white shadow-md transition-colors enabled:hover:bg-[#656D74] disabled:opacity-50"
    >
      <File size={20} aria-hidden />
    </button>
  )
}

export function FolderTile({ name, count }: { name: string; count: number }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <Folder size={18} className="text-teal" aria-hidden />
      <span className="mt-1.5 block text-[14px] font-medium leading-tight text-ink">{name}</span>
      <span className="text-[13px] text-muted">{count} saved</span>
    </div>
  )
}

export type RunState = 'filing' | 'running' | 'done'

export function RunButton({ state, disabled, onClick }: { state: RunState; disabled?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-disabled={state === 'running' || undefined} // not disabled, so keyboard focus stays here
      onClick={state === 'running' ? undefined : onClick}
      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-teal px-5 text-[15px] font-semibold text-on-teal transition-colors enabled:hover:bg-teal-hover disabled:opacity-50 aria-disabled:cursor-default aria-disabled:bg-teal aria-disabled:opacity-50"
    >
      {state === 'done' ? <RotateCcw size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      {state === 'filing' ? 'Run' : state === 'running' ? 'Creating slips…' : 'Start again'}
    </button>
  )
}
