import { Reveal } from '../../lib/motion'
import EmergencyScreen from './EmergencyScreen'

const DECISIONS = [
  { title: 'Pinned, never buried', body: 'Emergency sits above the buddy in every chat. Nobody should have to search a menu in a crisis.' },
  { title: 'Ask in plain words', body: 'People pick what’s happening, not a service name, and the screen routes them to 988, 911, or someone they trust.' },
  { title: 'Consent and a way back', body: 'Location sharing is opt-in, and “I’m safe now” returns to the same chat with the buddy still there.' },
]

export default function EmergencyShowcase() {
  return (
    <div>
      <Reveal>
        <EmergencyScreen />
      </Reveal>
      <p className="mt-3 font-mono text-[12px] uppercase tracking-label text-muted">New screen designed in 2026 · not part of the original 2023 prototype · nothing is dialed</p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {DECISIONS.map((d, i) => (
          <Reveal key={d.title} delay={i * 0.06} className="border-t-2 border-teal pt-4">
            <h3 className="text-[16.5px] font-semibold">{d.title}</h3>
            <p className="mt-1.5 text-[15px]">{d.body}</p>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
