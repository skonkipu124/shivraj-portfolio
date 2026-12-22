/**
 * The n8n delivery automation, simplified from the 47 nodes on the live canvas.
 * Every patient, order, address and tracking value here is invented.
 */
export type NodeKind = 'clock' | 'drive' | 'file' | 'code' | 'filter' | 'branch' | 'sheet' | 'mail' | 'merge' | 'server' | 'wait'

export interface FlowNode {
  id: string
  kind: NodeKind
  label: string
  /** Column and row inside the lane. Rows can be fractional for split branches. */
  col: number
  row: number
  detail: string
  /** What the sample order looks like once this step has run. */
  sample: string
}

export interface Lane {
  id: string
  title: string
  time: string
  /** Node count on the real canvas. */
  count: number
  rows: number
  nodes: FlowNode[]
  edges: [string, string][]
}

export const CANVAS_COLS = 11

export const LANES: Lane[] = [
  {
    id: 'batch',
    title: 'Nimble to Falcon',
    time: 'On demand · Mon–Sat 2:00 PM as backup',
    count: 28,
    rows: 2,
    nodes: [
      { id: 'b1', kind: 'clock', label: 'Start daily run', col: 0, row: 0, detail: 'Starts when staff press Run. If nobody does, it starts by itself at 2:00 PM, Monday to Saturday. It clears the previous batch from the working sheet.', sample: 'Batch started' },
      { id: 'b2', kind: 'drive', label: 'Find receipts', col: 1, row: 0, detail: 'Looks in a Google Drive folder that syncs with the desktop folder where staff save receipts and removes any repeated files.', sample: 'sample-receipt.pdf' },
      { id: 'b3', kind: 'file', label: 'Read PDF', col: 2, row: 0, detail: 'Checks that the file really is a PDF, then turns it into plain text.', sample: 'Plain text, one receipt' },
      { id: 'b4', kind: 'code', label: 'Pick out order', col: 3, row: 0, detail: 'JavaScript finds the order number, patient, contact details, Rx numbers and delivery instructions. No AI model is involved.', sample: 'Order SAMPLE-0142 · Rx 700123' },
      { id: 'b5', kind: 'code', label: 'Split address', col: 4, row: 0, detail: 'Separates street, unit, city, state and ZIP. It also catches unit numbers written without “Apt”, such as “Drive 408”.', sample: '200 SAMPLE DRIVE · APT 408' },
      { id: 'b6', kind: 'filter', label: 'Skip repeats', col: 5, row: 0, detail: 'Compares the order number with a log of everything already processed, so an old receipt is never shipped twice.', sample: 'New order, continue' },
      { id: 'b7', kind: 'branch', label: 'Delivery only', col: 6, row: 0, detail: 'Pickup orders stop here. Only deliveries go on to the courier.', sample: 'Delivery, continue' },
      { id: 'b8', kind: 'sheet', label: 'Courier row', col: 7, row: 0, detail: 'Writes the order into Google Sheets in the exact column layout that Falcon, the courier, accepts.', sample: 'Courier row added' },
      { id: 'b8b', kind: 'sheet', label: 'Add to tracking', col: 8, row: 1, detail: 'Writes the same order to a tracking sheet. The other two workflows pick it up from there.', sample: 'Tracking row added, number pending' },
      { id: 'b9', kind: 'sheet', label: 'Log order', col: 8, row: 0, detail: 'Records the order number so tomorrow’s run knows to skip it.', sample: 'SAMPLE-0142 logged' },
      { id: 'b10', kind: 'file', label: 'Build CSV', col: 9, row: 0, detail: 'Turns the finished sheet into a dated CSV file.', sample: 'delivery_batch.csv' },
      { id: 'b11', kind: 'mail', label: 'Email courier', col: 10, row: 0, detail: 'Emails the batch to the courier, ready to be created as shipments.', sample: 'Batch sent to courier' },
    ],
    edges: [['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'b5'], ['b5', 'b6'], ['b6', 'b7'], ['b7', 'b8'], ['b8', 'b9'], ['b8', 'b8b'], ['b9', 'b10'], ['b10', 'b11']],
  },
  {
    id: 'tracking',
    title: 'Tracking numbers',
    time: 'Daily · 4:05 PM',
    count: 4,
    rows: 1,
    nodes: [
      { id: 't1', kind: 'mail', label: 'Courier email', col: 0, row: 0, detail: 'Checks Gmail for the courier’s daily order report.', sample: 'Report received' },
      { id: 't2', kind: 'branch', label: 'Report attached?', col: 1, row: 0, detail: 'Continues only if the email really has the daily report attached.', sample: 'Yes, continue' },
      { id: 't3', kind: 'file', label: 'Read report', col: 2, row: 0, detail: 'Reads each shipment and its tracking number from the report.', sample: 'Tracking TRK-000142' },
      { id: 't4', kind: 'sheet', label: 'Save tracking', col: 3, row: 0, detail: 'Adds the tracking number to the matching row in the tracking sheet.', sample: 'TRK-000142 saved to the order' },
    ],
    edges: [['t1', 't2'], ['t2', 't3'], ['t3', 't4']],
  },
  {
    id: 'closeout',
    title: 'Nimble completion',
    time: 'Daily · 6:30 PM',
    count: 13,
    rows: 2,
    nodes: [
      { id: 'c1', kind: 'clock', label: 'Start evening run', col: 0, row: 0.5, detail: 'Starts after the courier’s tracking numbers have come in.', sample: 'Evening run started' },
      { id: 'c2', kind: 'code', label: 'Find last row', col: 1, row: 0.5, detail: 'Remembers the last row handled for each carrier, so only new shipments are looked at.', sample: 'Continue from the last saved row' },
      { id: 'c3', kind: 'sheet', label: 'Falcon rows', col: 2, row: 0, detail: 'Reads shipments that went out with Falcon.', sample: '1 Falcon shipment' },
      { id: 'c4', kind: 'sheet', label: 'Stamps rows', col: 2, row: 1, detail: 'Reads shipments that went out by mail through Stamps.', sample: 'No Stamps shipments' },
      { id: 'c5', kind: 'code', label: 'Keep new', col: 3, row: 0, detail: 'Keeps only new rows that have a tracking number, and tidies the dates into one format.', sample: 'TRK-000142/Falcon' },
      { id: 'c6', kind: 'code', label: 'Keep new', col: 3, row: 1, detail: 'Applies the same check to the Stamps shipments.', sample: 'Nothing to add' },
      { id: 'c7', kind: 'merge', label: 'Combine', col: 4, row: 0.5, detail: 'Joins both carriers into one list.', sample: '1 task to complete' },
      { id: 'c8', kind: 'branch', label: 'Anything new?', col: 5, row: 0.5, detail: 'If there is nothing new today, the run ends here.', sample: 'Yes, continue' },
      { id: 'c9', kind: 'server', label: 'Complete task', col: 6, row: 0.5, detail: 'Sends the list to a small server on a pharmacy computer. A script there opens the Nimble task list, finds each delivery and completes it with its tracking note.', sample: 'Task completed with TRK-000142' },
      { id: 'c10', kind: 'wait', label: 'Wait 10 min', col: 7, row: 0.5, detail: 'Gives the server time to work through the list.', sample: 'Waiting' },
      { id: 'c11', kind: 'server', label: 'Check status', col: 8, row: 0.5, detail: 'Asks the server for its status.', sample: 'Status received' },
      { id: 'c12', kind: 'code', label: 'Save position', col: 9, row: 0.5, detail: 'Saves the last row handled for each carrier, ready for tomorrow.', sample: 'Loop closed' },
    ],
    edges: [['c1', 'c2'], ['c2', 'c3'], ['c2', 'c4'], ['c3', 'c5'], ['c4', 'c6'], ['c5', 'c7'], ['c6', 'c7'], ['c7', 'c8'], ['c8', 'c9'], ['c9', 'c10'], ['c10', 'c11'], ['c11', 'c12']],
  },
  {
    id: 'clinic',
    title: 'Clinic reminder',
    time: 'Mondays · 9:30 AM',
    count: 2,
    rows: 1,
    nodes: [
      { id: 'r1', kind: 'clock', label: 'Start of week', col: 0, row: 0, detail: 'Runs once a week, on Monday morning.', sample: 'Separate from the order loop' },
      { id: 'r2', kind: 'mail', label: 'Email clinic', col: 1, row: 0, detail: 'Asks a partner clinic for the week’s injection list and the best delivery times, so the pharmacy can prepare.', sample: 'Separate from the order loop' },
    ],
    edges: [['r1', 'r2']],
  },
]

/** The path one sample order takes across the three daily workflows. */
export const ORDER_PATH = [
  'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b8b', 'b9', 'b10', 'b11',
  't1', 't2', 't3', 't4',
  'c1', 'c2', 'c3', 'c5', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12',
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

export const COURIERS = ['Falcon', 'Stamps', 'RX2Go'] as const
export type Courier = (typeof COURIERS)[number]

/** Paid orders in the staff demo. One receipt can't be read, to show how failures are caught. */
export const PAID_ORDERS = [
  { id: 'SAMPLE-0142', patient: 'Jordan Sample', service: 'Courier 1–2 days', readable: true },
  { id: 'SAMPLE-0143', patient: 'Casey Example', service: 'By mail', readable: true },
  { id: 'SAMPLE-0144', patient: 'Robin Placeholder', service: 'Courier 1–2 days', readable: false },
  { id: 'SAMPLE-0145', patient: 'Avery Testcase', service: 'Courier 1–2 days', readable: true },
]
