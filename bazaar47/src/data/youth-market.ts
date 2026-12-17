// data/youth-market.ts

export const YOUTH_MARKET_DATE = '2026-12-26'

export const YOUTH_MAX_BOOTHS = 20

export const YOUTH_HOURS = '4:00 PM – 6:00 PM'
export const YOUTH_SETUP_TIME = '3:00 PM'
export const YOUTH_CAREGIVER_NOTE =
  'A parent or caregiver must stay with the youth vendor for the entire market (4:00 PM – 6:00 PM).'

export const YOUTH_PRICING: Record<
  'elementary' | 'middle' | 'high',
  { label: string; price: number }
> = {
  elementary: { label: 'Elementary School', price: 15 },
  middle: { label: 'Middle School', price: 20 },
  high: { label: 'High School', price: 25 },
}

export const YOUTH_HOLD_MINUTES = 15

export const YOUTH_COPY = {
  title: 'Youth Vendor Sign-Up',
  subtitle: 'Saturday, December 26 · Downtown Winter Market',
  intro:
    "Calling all young makers, artists, and entrepreneurs! This is a relaxed, supportive first-market experience — you don't need to have it all figured out. Bring whatever you've made and we'll help you set up.",
  hours: YOUTH_HOURS,
  setupTime: YOUTH_SETUP_TIME,
  caregiverNote: YOUTH_CAREGIVER_NOTE,
  boothDetails: [
    'Each youth booth is an 8x8 space with a sunsail and a gridwall behind you.',
    'Bring your own table, chair, and display setup.',
    'One light is included — extra lighting is highly encouraged for foot traffic!',
  ],
}