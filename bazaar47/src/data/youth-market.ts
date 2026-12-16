// data/youth-market.ts

export const YOUTH_MARKET_DATE = '2026-12-26'

export const YOUTH_MAX_BOOTHS = 40 // Adjust if needed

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
    'Calling all young makers & artists! Sign up to vend your handmade goods, art, and creations at the Downtown Winter Market on December 26th.',
  boothDetails: [
    'Bring your own setup if you have a tent or display you prefer.',
    'Extra lighting is encouraged — brighter booths get more foot traffic!',
  ],
}