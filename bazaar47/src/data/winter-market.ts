// data/winter-market.ts

export const WINTER_MARKET_DATES = [
  '2026-11-21', // Sat
  '2026-11-28', // Sat
  '2026-12-05', // Sat
  '2026-12-12', // Sat
  '2026-12-19', // Sat
  '2026-12-26', // Sat
  '2027-01-02', // Sat
] as const

export const CUSTOM_DATE_CAPACITIES: Record<string, number> = {
  '2026-12-26': 60,
  '2027-01-02': 60,
}

// Dates that are "Sold Out" of Bazaar47's provided tents,
// but vendors can still apply if they bring their own tent (BYO).
export const BRING_YOUR_OWN_TENT_DATES: string[] = ['2027-01-02']

// Force specific dates to show as completely Sold Out (no BYO exception)
export const MANUAL_SOLD_OUT_DATES: string[] = [
  '2026-11-21',
  '2026-11-28',
  '2026-12-05',
  '2026-12-12',
  '2026-12-19',
  // NOTE: 2027-01-02 is intentionally NOT listed here so BYO Tent sign-ups can still go through.
]

// Number of provided booths available per date before BYO kicks in.
// Dec 19 and Jan 2 are the historical BYO dates.
export const PROVIDED_BOOTH_CUTOFF: Record<string, number> = {
  '2026-12-19': 60,
  '2027-01-02': 60,
}

// Private bypass codes for manually sold-out dates
export const PRIVATE_BYPASS_CODES: Record<string, string[]> = {
  'WM19-STAFF-2026': ['2026-12-19'],
}

export function getBypassDatesForCode(code: string | null | undefined): string[] {
  if (!code) return []
  return PRIVATE_BYPASS_CODES[code.trim()] || []
}

export function isValidBypassCodeForDate(
  code: string | null | undefined,
  dateIso: string
): boolean {
  return getBypassDatesForCode(code).includes(dateIso)
}

export const DEFAULT_VENDOR_CAPACITY = 40
export const VENDOR_FEE_PER_DAY = 40
export const VENUE_NAME = 'The Streatery'
export const VENUE_ADDRESS = '106 SW 1st Ave, Gainesville, FL 32601'
export const MARKET_HOURS = '4:00 PM – 10:00 PM'
export const HOLD_DURATION_MINUTES = 15

export function getCapacityForDate(date: string): number {
  return CUSTOM_DATE_CAPACITIES[date] || DEFAULT_VENDOR_CAPACITY
}

export function isDatePassed(dateIso: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${dateIso}T12:00:00`)
  target.setHours(0, 0, 0, 0)
  return target < today
}

export function isDateManuallySoldOut(dateIso: string): boolean {
  return MANUAL_SOLD_OUT_DATES.includes(dateIso)
}

export const MARKET_COPY = {
  title: 'Downtown Winter Market',
  subtitle: 'Saturdays · Nov 21 – Jan 2',
  intro:
    'A European-inspired night market in the heart of downtown Gainesville. 40 rotating vendor booths, live music, and cozy holiday vibes under the string lights.',
  about: [
    'The Downtown Winter Market Series returns to The Streatery for seven Saturdays of artisan vendors, live music, wellness spaces, and community.',
    'Around 40 European-inspired booths each night feature rotating local merchants, vintage clothing, and handmade crafts. Hosted by Bazaar47 in partnership with Big: Culture & Arts Festival (Big CAAF).',
  ],
  vendorPitch:
    'Apply to vend at one or more nights. Each night has 40 spots. Fee is $40 per night. Tables, tents, and electricity available on request.',
  boothDetails: [
    'We will be providing our 8x8 booths for vendors to utilize. The booths are equipped with:',
    '• A sunsail',
    '• A gridwall behind you for display',
    '• A 6-foot foldable table with a black cloth',
    '• One light',
    'Extra lighting is highly suggested - the brighter your booth, the more foot traffic.',
  ],
}