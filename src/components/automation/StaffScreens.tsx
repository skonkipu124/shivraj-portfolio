import folder from '../../assets/pharmacy/folder.webp'
import n8n from '../../assets/pharmacy/n8n.webp'
import nimble from '../../assets/pharmacy/nimble.webp'
import slip from '../../assets/pharmacy/slip.webp'
import { Reveal } from '../../lib/motion'
import ZoomImage from '../ZoomImage'

const SCREENS = [
  {
    src: nimble,
    title: 'Save the receipt',
    body: 'In the pharmacy’s order system, click the round button and choose courier or UPS.',
    alt: 'Pharmacy order system task list with five sample deliveries. The round button’s menu is open and the pointer is on Courier.',
  },
  {
    src: folder,
    title: 'Receipts collect in a folder',
    body: 'Courier and UPS orders each have a folder on the desktop.',
    alt: 'Desktop folder named Courier holding 15 sample PDF receipts, beside folders for UPS and Not processed.',
  },
  {
    src: n8n,
    title: 'Run the automation',
    body: 'It reads every receipt and sends the list to the courier.',
    alt: 'Automation after a finished run, with a green check on each of its six steps and the message 15 receipts read.',
  },
  {
    src: slip,
    title: 'Put the slip on the bag',
    body: 'Find the order, attach its slip, and it’s ready for the courier.',
    alt: 'Two paper pharmacy bags, one with a courier slip and one with a UPS label, both made out to sample patients.',
  },
]

/** The staff side in four pictures. Recreated screens with invented orders, not captures of the live system. */
export default function StaffScreens() {
  return (
    <>
      <ol className="grid gap-x-5 gap-y-8 md:grid-cols-2">
        {SCREENS.map((s, i) => (
          <li key={s.title}>
            <Reveal delay={(i % 2) * 0.06}>
              <ZoomImage src={s.src} alt={s.alt} title={s.title} width={1600} height={1000} className="w-full overflow-hidden rounded-2xl border border-line transition-colors hover:border-teal">
                <img src={s.src} alt={s.alt} width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
              </ZoomImage>
              <h3 className="mt-3 text-[17px] font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-0.5 text-[15px]">{s.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-[13.5px] text-muted">These screens are recreated with made-up orders to protect patient privacy.</p>
    </>
  )
}
