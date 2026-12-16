// app/components/nye-party/NyeCountdown.tsx
'use client'

import { useEffect, useState } from 'react'
import { NYE_COLORS } from '@/data/nye-party'

// Target: December 31, 2026 at 12:00 AM (midnight at the start of NYE day)
const TARGET_ISO = '2026-12-31T00:00:00'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  isPast: boolean
}

function calculateTimeLeft(): TimeLeft {
  const target = new Date(TARGET_ISO).getTime()
  const now = Date.now()
  const diff = target - now

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true }
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return { days, hours, minutes, seconds, isPast: false }
}

export function NyeCountdown({ compact = false }: { compact?: boolean }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])

  // Avoid hydration mismatch on first render
  if (!timeLeft) {
    return (
      <div className="inline-flex items-center gap-2 bg-poppy text-plaster px-4 py-2 rounded-2xl border-2 border-chartreuse/60 shadow-lg opacity-80">
        <span className="font-host-grotesk font-bold text-xs uppercase tracking-wider">
          Counting down to NYE...
        </span>
      </div>
    )
  }

  if (timeLeft.isPast) {
    return (
      <div className="inline-flex items-center gap-2 bg-chartreuse text-grove px-5 py-2 rounded-2xl border-2 border-grove shadow-lg">
        <span className="font-host-grotesk-narrow font-black text-lg uppercase tracking-wider">
          🎉 It&apos;s NYE! Let&apos;s Party!
        </span>
      </div>
    )
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hrs', value: timeLeft.hours },
    { label: 'Min', value: timeLeft.minutes },
    { label: 'Sec', value: timeLeft.seconds },
  ]

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 bg-grove/90 border border-chartreuse/40 px-3 py-1.5 rounded-xl">
        <span className="font-host-grotesk text-[10px] uppercase tracking-wider text-chartreuse font-bold">
          Countdown:
        </span>
        {units.map((u) => (
          <div key={u.label} className="flex items-baseline gap-0.5">
            <span className="font-host-grotesk-narrow font-black text-sm text-plaster">
              {String(u.value).padStart(2, '0')}
            </span>
            <span className="font-host-grotesk text-[9px] text-plaster/60 uppercase">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 bg-grove/95 px-4 sm:px-6 py-3 rounded-2xl border-2 border-chartreuse/60 shadow-xl">
      <span className="font-host-grotesk text-[10px] sm:text-xs uppercase tracking-[0.25em] text-chartreuse font-black mr-1">
        Countdown to NYE
      </span>
      <div className="flex items-center gap-2 sm:gap-3">
        {units.map((u, idx) => (
          <div key={u.label} className="flex items-center gap-2 sm:gap-3">
            <div className="flex flex-col items-center min-w-[42px] sm:min-w-[54px]">
              <span
                className="font-host-grotesk-narrow font-black text-2xl sm:text-3xl leading-none"
                style={{ color: NYE_COLORS.chartreuse }}
              >
                {String(u.value).padStart(2, '0')}
              </span>
              <span className="font-host-grotesk text-[9px] sm:text-[10px] uppercase tracking-wider text-plaster/70 mt-1">
                {u.label}
              </span>
            </div>
            {idx < units.length - 1 && (
              <span className="font-host-grotesk font-black text-chartreuse/50 text-xl sm:text-2xl -mt-3">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}