// app/components/nye-party/nye-party-section.tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles, Ticket } from 'lucide-react'
import overlay from '@/assets/newAssets/overlay.png'
import { NYE_CONFIG } from '@/data/nye-party'
import { NyeCountdown } from './NyeCountdown'

export function NyePartySection() {
  return (
    <section className="relative w-full bg-rosewood overflow-hidden">
      {/* Texture + Neon Glows */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <Image src={overlay} alt="" fill className="object-cover" />
      </div>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-poppy/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-chartreuse/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-hippie/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-16 md:py-24 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-8 h-px bg-chartreuse/60" />
            <span className="font-host-grotesk text-[10px] sm:text-xs text-chartreuse uppercase tracking-[0.3em] font-bold flex items-center gap-2">
              <Sparkles className="w-3 h-3" />
              {NYE_CONFIG.dateDisplay} · {NYE_CONFIG.timeDisplay}
              <Sparkles className="w-3 h-3" />
            </span>
            <span className="w-8 h-px bg-chartreuse/60" />
          </div>

          {/* Title */}
          <h2 className="font-host-grotesk-narrow font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.92] tracking-tight">
            <span className="block text-chartreuse drop-shadow-[0_3px_0_rgba(150,22,26,0.8)]">
              BAZAAR
            </span>
            <span className="block text-hippie mt-1">
              NEW YEAR&apos;S
            </span>
            <span className="block text-hippie">
              EVE PARTY!
            </span>
          </h2>

          {/* LIVE COUNTDOWN (replaces static 2027 pill) */}
          <div className="mt-6 flex justify-center">
            <NyeCountdown />
          </div>

          {/* Info pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
            <div className="bg-grove/90 border border-chartreuse/30 rounded-xl px-4 py-2.5 text-left">
              <p className="font-host-grotesk text-[10px] uppercase tracking-wider text-chartreuse font-bold">
                Dress Code
              </p>
              <p className="font-host-grotesk text-xs sm:text-sm text-plaster font-semibold">
                Nowhere 2 Wear It!!
              </p>
            </div>
            <div className="bg-grove/90 border border-hippie/30 rounded-xl px-4 py-2.5 text-left">
              <p className="font-host-grotesk text-[10px] uppercase tracking-wider text-hippie font-bold">
                Midnight Ball Drop
              </p>
              <p className="font-host-grotesk text-xs sm:text-sm text-plaster font-semibold">
                Live Aerialist · Ananda
              </p>
            </div>
            <div className="bg-chartreuse text-grove rounded-xl px-4 py-2.5 text-left shadow-md">
              <p className="font-host-grotesk text-[10px] uppercase tracking-wider font-black opacity-70">
                Tickets
              </p>
              <p className="font-host-grotesk text-xs sm:text-sm font-black">
                ${NYE_CONFIG.presalePrice} presale · ${NYE_CONFIG.doorPrice} door
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/nye-party"
              className="inline-flex items-center gap-2 bg-chartreuse hover:bg-hippie text-grove hover:text-rosewood font-host-grotesk font-black text-base px-8 py-4 rounded-xl transition-all duration-300 hover:scale-[1.03] shadow-lg"
            >
              <Ticket className="w-5 h-5" />
              Get Tickets — ${NYE_CONFIG.presalePrice}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <p className="font-host-grotesk text-xs text-plaster/50 mt-5">
            {NYE_CONFIG.venueName} · {NYE_CONFIG.address}
          </p>
        </motion.div>
      </div>
    </section>
  )
}