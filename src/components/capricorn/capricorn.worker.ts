import { drawCapricorn } from './drawing'

/** Builds the Capricorn's dots off the main thread (it takes a few hundred milliseconds) and hands them back. */
const scope = self as unknown as {
  onmessage: (() => void) | null
  postMessage: (message: Float32Array, transfer: ArrayBuffer[]) => void
}
scope.onmessage = () => {
  const dots = drawCapricorn()
  scope.postMessage(dots, [dots.buffer as ArrayBuffer])
}
