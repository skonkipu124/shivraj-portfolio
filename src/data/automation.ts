/**
 * The n8n delivery automation, cut from the 47 nodes on the live canvas to the 12 steps that explain it.
 * Every patient, order, address and tracking value here is invented.
 */
export type NodeKind = 'folder' | 'read' | 'address' | 'filter' | 'sheet' | 'mail' | 'tracking' | 'match' | 'search' | 'task' | 'complete'

export interface FlowNode {
  id: string
  kind: NodeKind
  label: string
  detail: string
  /** What the sample order looks like once this step has run. */
  sample: string
}

export interface Stage {
  id: string
  title: string
  time: string
  nodes: FlowNode[]
}

export const STAGES: Stage[] = [
  {
    id: 'send',
    title: '1. Send orders to the courier',
    time: 'When staff press Run',
    nodes: [
      { id: 'a1', kind: 'folder', label: 'Collect receipts', detail: 'Picks up every receipt staff saved in the courier’s folder.', sample: 'sample-receipt.pdf' },
      { id: 'a2', kind: 'read', label: 'Read the details', detail: 'JavaScript finds the name, phone, address, prescription number and delivery note. No AI is used here.', sample: 'Jordan Sample · Prescription 700123' },
      { id: 'a3', kind: 'address', label: 'Sort the address', detail: 'Splits the address into street, apartment, city, state and ZIP.', sample: '200 Sample Drive · Apt 408' },
      { id: 'a4', kind: 'filter', label: 'Keep new deliveries', detail: 'Skips pickup orders and any order that was already sent.', sample: 'New delivery, continue' },
      { id: 'a5', kind: 'sheet', label: 'Fill the spreadsheet', detail: 'Adds the order to a sheet, using the columns the courier asked for.', sample: 'Row added' },
      { id: 'a6', kind: 'mail', label: 'Email the courier', detail: 'Sends the finished sheet to the courier, who makes the delivery slips from it.', sample: 'Sent to the local courier' },
    ],
  },
  {
    id: 'track',
    title: '2. Get tracking numbers',
    time: 'Daily, 4:05 PM',
    nodes: [
      { id: 'b1', kind: 'mail', label: 'Open courier’s email', detail: 'Finds the daily report the courier sends back.', sample: 'Report received' },
      { id: 'b2', kind: 'tracking', label: 'Read tracking numbers', detail: 'Reads the tracking number for each delivery in the report.', sample: 'TRK-000142' },
      { id: 'b3', kind: 'match', label: 'Match to orders', detail: 'Saves each tracking number next to the right order.', sample: 'Jordan Sample · TRK-000142' },
    ],
  },
  {
    id: 'finish',
    title: '3. Finish the task',
    time: 'Daily, 6:30 PM',
    nodes: [
      { id: 'c1', kind: 'search', label: 'Find new shipments', detail: 'Lists the deliveries that got a tracking number since the last run.', sample: '1 new shipment' },
      { id: 'c2', kind: 'task', label: 'Open the task', detail: 'A script on a pharmacy computer opens the pharmacy’s order system and finds the delivery task.', sample: 'Task found' },
      { id: 'c3', kind: 'complete', label: 'Mark it complete', detail: 'Adds the tracking number as a note and completes the task, so staff don’t have to.', sample: 'Done' },
    ],
  },
]

export type ReceiptField = 'order' | 'name' | 'phone' | 'street' | 'unit' | 'city' | 'rx' | 'note'

export const RECEIPT_FIELDS: { id: ReceiptField; column: string; value: string }[] = [
  { id: 'name', column: 'Destination name', value: 'Jordan Sample' },
  { id: 'street', column: 'Destination address', value: '200 SAMPLE DRIVE' },
  { id: 'unit', column: 'Suite / apt', value: 'APT 408' },
  { id: 'city', column: 'City, state, ZIP', value: 'ROCKVILLE · MD · 20850' },
  { id: 'phone', column: 'Contact phone', value: '(301) 555-0142' },
  { id: 'rx', column: 'Reference', value: '700123' },
  { id: 'note', column: 'Comments', value: 'Leave with front desk' },
  { id: 'order', column: 'Processed log', value: 'SAMPLE-0142' },
]

export const COURIERS = ['Local courier', 'Mail'] as const
export type Courier = (typeof COURIERS)[number]

/** Paid orders in the staff demo. One receipt can't be read, to show how failures are caught. */
export const PAID_ORDERS = [
  { id: 'SAMPLE-0142', patient: 'Jordan Sample', service: 'Courier 1–2 days', readable: true },
  { id: 'SAMPLE-0143', patient: 'Casey Example', service: 'By mail', readable: true },
  { id: 'SAMPLE-0144', patient: 'Robin Placeholder', service: 'Courier 1–2 days', readable: false },
  { id: 'SAMPLE-0145', patient: 'Avery Testcase', service: 'Courier 1–2 days', readable: true },
]

export const LOCATIONS = ['Germantown', 'Baltimore', 'Annapolis', 'Columbia']
