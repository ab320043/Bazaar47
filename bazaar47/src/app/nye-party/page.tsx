// app/nye-party/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Loader2, AlertCircle, CheckCircle2, CreditCard,
  Lock, Sparkles, MapPin, Ticket, Calendar, Music, ShieldCheck, PartyPopper
} from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements, PaymentElement, useStripe, useElements,
} from '@stripe/react-stripe-js'
import overlay from '@/assets/newAssets/overlay.png'
import { NYE_CONFIG } from '@/data/nye-party'
import { NyeCountdown } from '@/app/components/nye-party/NyeCountdown'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function CheckoutForm({
  clientSecret, totalAmount, onSuccess, onError,
}: {
  clientSecret: string
  totalAmount: number
  onSuccess: () => void
  onError: (msg: string) => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)

  const handlePay = async () => {
    if (!stripe || !elements) return
    setIsProcessing(true)
    try {
      const { error: submitError } = await elements.submit()
      if (submitError) {
        onError(submitError.message || 'Validation failed')
        return
      }
      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/nye-party?success=true`,
        },
      })
      if (error) onError(error.message || 'Payment failed')
      else onSuccess()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Payment failed')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-grove rounded-2xl border border-chartreuse/30 p-5 sm:p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-chartreuse/10 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-5 h-5 text-chartreuse" />
          <span className="font-host-grotesk font-bold text-plaster text-lg">
            Secure Checkout
          </span>
        </div>
        <div className="bg-white rounded-xl p-4 mb-5">
          <PaymentElement />
        </div>
        <button
          type="button"
          onClick={handlePay}
          disabled={!stripe || isProcessing}
          className="w-full bg-chartreuse hover:bg-plaster text-grove hover:text-rosewood font-host-grotesk font-bold text-base py-4 rounded-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 shadow-lg"
        >
          {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
          {isProcessing ? 'Processing...' : `Pay $${totalAmount}.00`}
        </button>
        <p className="font-host-grotesk text-xs text-plaster/50 text-center mt-3">
          Payments are securely processed by Stripe.
        </p>
      </div>
    </div>
  )
}

export default function NyePartyPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    instagram: '',
    city: '',
    songRequest: '',
    quantity: 1,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const totalAmount = form.quantity * NYE_CONFIG.presalePrice

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    if (name === 'quantity') {
      const num = parseInt(value, 10)
      if (!Number.isNaN(num)) {
        setForm(prev => ({
          ...prev,
          quantity: Math.max(1, Math.min(NYE_CONFIG.maxTicketsPerOrder, num)),
        }))
      }
      return
    }
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.fullName.trim()) return setError('Full name is required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Please enter a valid email.')
    }
    if (!form.instagram.trim()) return setError('Instagram handle is required.')
    if (!form.city.trim()) return setError('Please enter your city.')

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/nye-party/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          instagram: form.instagram.trim(),
          city: form.city.trim(),
          songRequest: form.songRequest.trim() || undefined,
          quantity: form.quantity,
        }),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error || 'Failed to create order')
      setClientSecret(data.clientSecret)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // HIGH-CONTRAST LABELS & INPUTS (Fixes the washed-out lime-on-cream issue)
  const inputClass =
    'w-full px-4 py-3 bg-white border-2 border-sand-dune/80 hover:border-rosewood/40 focus:border-cypress focus:ring-2 focus:ring-chartreuse/40 rounded-xl focus:outline-none font-host-grotesk text-rosewood placeholder:text-rosewood/35 shadow-sm transition-all'
  const labelClass =
    'font-host-grotesk font-bold text-xs uppercase tracking-wider text-rosewood block mb-1.5'

  return (
    <div className="relative min-h-screen bg-rosewood pb-20">
      {/* Neon background glows */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <Image src={overlay} alt="" fill className="object-cover" />
      </div>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-poppy/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-chartreuse/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-16 max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-plaster/80 hover:text-plaster font-host-grotesk text-sm mb-8 group bg-grove/80 px-4 py-2 rounded-full shadow-sm border border-plaster/10 w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </Link>

        {/* Hero Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 h-px bg-chartreuse/60" />
            <span className="font-host-grotesk text-[10px] sm:text-xs text-chartreuse uppercase tracking-[0.3em] font-bold flex items-center gap-2">
              <PartyPopper className="w-3 h-3" />
              {NYE_CONFIG.dateDisplay} · {NYE_CONFIG.timeDisplay}
            </span>
            <span className="w-8 h-px bg-chartreuse/60" />
          </div>

          <h1 className="font-host-grotesk-narrow font-black text-5xl md:text-6xl text-plaster leading-[0.92]">
            <span className="block text-chartreuse drop-shadow-[0_3px_0_rgba(150,22,26,0.8)]">
              BAZAAR
            </span>
            <span className="block text-hippie mt-1">NEW YEAR&apos;S</span>
            <span className="block text-hippie">EVE PARTY!</span>
          </h1>

          {/* LIVE COUNTDOWN (replaces static 2027 pill) */}
          <div className="mt-6 flex justify-center">
            <NyeCountdown />
          </div>
        </div>

        {/* Event Details Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <div className="bg-grove/90 border border-chartreuse/30 rounded-2xl p-4 text-center">
            <MapPin className="w-5 h-5 text-chartreuse mx-auto mb-1.5" />
            <p className="font-host-grotesk text-[10px] uppercase tracking-wider text-plaster/60">Where</p>
            <p className="font-host-grotesk font-bold text-plaster text-sm mt-0.5">
              {NYE_CONFIG.venueName}
            </p>
            <p className="font-host-grotesk text-xs text-plaster/60">{NYE_CONFIG.address}</p>
          </div>
          <div className="bg-grove/90 border border-hippie/30 rounded-2xl p-4 text-center">
            <Calendar className="w-5 h-5 text-hippie mx-auto mb-1.5" />
            <p className="font-host-grotesk text-[10px] uppercase tracking-wider text-plaster/60">When</p>
            <p className="font-host-grotesk font-bold text-plaster text-sm mt-0.5">
              {NYE_CONFIG.dateDisplay}
            </p>
            <p className="font-host-grotesk text-xs text-plaster/60">{NYE_CONFIG.timeDisplay}</p>
          </div>
          <div className="bg-chartreuse rounded-2xl p-4 text-center">
            <Ticket className="w-5 h-5 text-grove mx-auto mb-1.5" />
            <p className="font-host-grotesk text-[10px] uppercase tracking-wider text-grove/60">Pricing</p>
            <p className="font-host-grotesk font-black text-grove text-sm mt-0.5">
              ${NYE_CONFIG.presalePrice} Presale
            </p>
            <p className="font-host-grotesk text-xs text-grove/70">
              ${NYE_CONFIG.doorPrice} at door
            </p>
          </div>
        </div>

        {/* Dress Code + Ball Drop Callout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          <div className="bg-chartreuse/95 rounded-2xl p-5 text-grove border-2 border-chartreuse">
            <p className="font-host-grotesk font-black text-xs uppercase tracking-wider mb-1">
              {NYE_CONFIG.dressCodeTitle}
            </p>
            {NYE_CONFIG.dressCodeLines.map((line, i) => (
              <p key={i} className="font-host-grotesk font-bold text-sm leading-snug">
                {line}
              </p>
            ))}
          </div>
          <div className="bg-hippie rounded-2xl p-5 text-rosewood border-2 border-hippie/80">
            <p className="font-host-grotesk font-black text-xs uppercase tracking-wider mb-1">
              {NYE_CONFIG.ballDropTitle}
            </p>
            {NYE_CONFIG.ballDropLines.map((line, i) => (
              <p key={i} className="font-host-grotesk font-bold text-sm leading-snug">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Success Screen */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-plaster rounded-3xl p-8 border-2 border-chartreuse shadow-xl text-center mb-6"
            >
              <div className="w-20 h-20 bg-chartreuse/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-cypress" />
              </div>
              <h2 className="font-host-grotesk-narrow font-black text-3xl text-rosewood">
                You&apos;re in! 🎉
              </h2>
              <p className="font-host-grotesk text-rosewood/70 mt-3 max-w-sm mx-auto">
                Payment received. Your ticket confirmation and details are on their way to your inbox. Get ready to dress weird!
              </p>
              <Link
                href="/"
                className="mt-8 inline-flex items-center gap-2 bg-rosewood hover:bg-chartreuse text-plaster hover:text-grove px-8 py-3 rounded-xl font-host-grotesk font-bold transition-all"
              >
                Back to Home
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        {!success && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-plaster rounded-3xl border-2 border-chartreuse/30 shadow-2xl overflow-hidden">
              <div className="bg-chartreuse text-grove p-5 sm:p-6 flex items-start gap-3">
                <div className="bg-grove/15 p-2 rounded-xl mt-0.5">
                  <Sparkles className="w-5 h-5 text-grove" />
                </div>
                <div>
                  <h2 className="font-host-grotesk font-black text-xl">
                    Get Your Tickets
                  </h2>
                  <p className="font-host-grotesk text-sm text-grove/80 mt-1">
                    ${NYE_CONFIG.presalePrice} presale · ${NYE_CONFIG.doorPrice} at the door
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className={labelClass}>
                      Full Name <span className="text-poppy">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                      className={inputClass}
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Email <span className="text-poppy">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Instagram Handle <span className="text-poppy">*</span>
                    </label>
                    <input
                      type="text"
                      name="instagram"
                      value={form.instagram}
                      onChange={handleChange}
                      required
                      placeholder="@handle"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      City <span className="text-poppy">*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Gainesville, FL"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    <Music className="w-3.5 h-3.5 inline mr-1 text-rosewood" />
                    Any song requests for the DJ?
                  </label>
                  <textarea
                    name="songRequest"
                    value={form.songRequest}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Optional — what do you want to hear at midnight?"
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div className="bg-sand-dune/30 rounded-2xl p-4 border border-sand-dune/60 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-host-grotesk font-bold text-sm text-rosewood">
                      Number of Tickets
                    </p>
                    <p className="font-host-grotesk text-xs text-rosewood/60">
                      ${NYE_CONFIG.presalePrice} each · max {NYE_CONFIG.maxTicketsPerOrder}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))
                      }
                      className="w-10 h-10 rounded-xl bg-white border border-rosewood/15 text-rosewood font-bold hover:bg-plaster transition-colors"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      name="quantity"
                      min={1}
                      max={NYE_CONFIG.maxTicketsPerOrder}
                      value={form.quantity}
                      onChange={handleChange}
                      className="w-16 text-center px-2 py-2.5 bg-white border border-rosewood/15 rounded-xl font-host-grotesk font-bold text-rosewood focus:outline-none focus:ring-2 focus:ring-chartreuse/40"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm(prev => ({
                          ...prev,
                          quantity: Math.min(NYE_CONFIG.maxTicketsPerOrder, prev.quantity + 1),
                        }))
                      }
                      className="w-10 h-10 rounded-xl bg-white border border-rosewood/15 text-rosewood font-bold hover:bg-plaster transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-grove text-plaster px-5 py-4 rounded-2xl">
                  <span className="font-host-grotesk font-bold text-sm uppercase tracking-wider">
                    Total
                  </span>
                  <span className="font-host-grotesk-narrow font-black text-2xl text-chartreuse">
                    ${totalAmount}.00
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-poppy text-plaster rounded-xl p-4 flex items-start gap-3 shadow-md">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="font-host-grotesk font-semibold text-sm">{error}</p>
              </div>
            )}

            {!clientSecret ? (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-chartreuse hover:bg-hippie text-grove hover:text-rosewood font-host-grotesk font-black text-lg py-5 rounded-2xl transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-3 shadow-lg group"
              >
                {isSubmitting ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                )}
                {isSubmitting
                  ? 'Creating order...'
                  : `Checkout — $${totalAmount}.00`}
              </button>
            ) : (
              <div className="pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret,
                    appearance: {
                      theme: 'stripe',
                      variables: {
                        colorPrimary: '#202912',
                        colorBackground: '#ffffff',
                        colorText: '#341B1C',
                        fontFamily: 'Host Grotesk, sans-serif',
                      },
                    },
                  }}
                  key={clientSecret}
                >
                  <CheckoutForm
                    clientSecret={clientSecret}
                    totalAmount={totalAmount}
                    onSuccess={() => setSuccess(true)}
                    onError={(m) => setError(m)}
                  />
                </Elements>
                <button
                  type="button"
                  onClick={() => {
                    setClientSecret(null)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="w-full text-center mt-4 text-plaster/50 hover:text-plaster font-host-grotesk text-sm font-semibold transition-colors"
                >
                  ← Edit ticket details
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  )
}