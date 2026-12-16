// data/nye-party.ts

export const NYE_CONFIG = {
  title: "Bazaar47 New Year's Eve Party!",
  year: '2027',
  dateIso: '2026-12-31',
  dateDisplay: 'Dec 31 – Jan 1',
  timeDisplay: '8:00 PM – 1:00 AM',
  venueName: 'Bazaar47',
  address: '60 SW 2nd St, Gainesville, FL',
  presalePrice: 5,
  doorPrice: 10,
  dressCodeTitle: 'DRESS CODE:',
  dressCodeLines: [
    'NOWHERE 2 WEAR IT!!',
    'Wear something you never',
    'have an excuse to wear anywhere else.'
  ],
  ballDropTitle: 'BALLDROP @ MIDNIGHT',
  ballDropLines: [
    'With Ananda, our local aerialist',
    'who will be the ball!',
  ],
  maxTicketsPerOrder: 10,
  holdDurationMinutes: 15,
} as const

// Flyer-inspired accent palette (mapped to your brand tokens)
export const NYE_COLORS = {
  bg: '#341B1C',        // rosewood
  chartreuse: '#CCD145', // neon lime
  hippie: '#FFB0BC',    // bubblegum pink
  poppy: '#96161A',     // bright red
  grove: '#202912',     // deep green
  plaster: '#EFEADE',   // cream
} as const