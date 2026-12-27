/** Goes inside a link that opens a new tab, so screen reader users know before they follow it. */
export default function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>
}
