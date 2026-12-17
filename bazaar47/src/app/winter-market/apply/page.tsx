// app/winter-market/apply/page.tsx
'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Loader2, AlertCircle, CheckCircle2, Calendar,
  CreditCard, Lock, Sparkles, MapPin, Check, ShieldCheck, Tent, AlertTriangle
} from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements, PaymentElement, useStripe, useElements,
} from '@stripe/react-stripe-js'
import overlay from '@/assets/newAssets/overlay.png'
import {
  VENDOR_FEE_PER_DAY,
  VENUE_NAME,
  MARKET_COPY,
  BRING_YOUR_OWN_TENT_DATES,
  MANUAL_SOLD_OUT_DATES,
  getBypassDatesForCode,
} from '@/data/winter-market'
import type { WinterMarketAvailability } from '@/types/winter-market'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function formatDayLabel(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }
}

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
        confirmParams: { return_url: `${window.location.origin}/winter-market/apply?success=true` },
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
          <span className="font-host-grotesk font-bold text-plaster text-lg">Secure Checkout</span>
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

export default function WinterMarketApplyPage() {
  const searchParams = useSearchParams()
  const bypassCode = searchParams.get('code') || undefined
  const bypassDates = useMemo(() => getBypassDatesForCode(bypassCode), [bypassCode])

  const [availability, setAvailability] = useState<WinterMarketAvailability[]>([])
  const [loadingAvailability, setLoadingAvailability] = useState(true)
  const [selectedDates, setSelectedDates] = useState<string[]>([])
  const disclaimerRef = useRef<HTMLDivElement>(null)

  const [form, setForm] = useState({
    fullName: '',
    preferredName: '',
    pronouns: '',
    businessName: '',
    phone: '',
    email: '',
    instagram: '',
    city: '',
    products: '',
    pricePoints: '',
    portfolioLink: '',
    soundSensitivity: 'no',
    accessibilityNeeds: '',
    consentHighlight: 'yes',
    consentMedia: 'yes',
    needsElectricity: false,
    needsExtensionCord: false,
    liabilityAgreement: false,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetch('/api/winter-market/availability')
      .then((r) => r.json())
      .then((d) => setAvailability(d.availability || []))
      .catch(() => setError('Failed to load availability'))
      .finally(() => setLoadingAvailability(false))
  }, [])

  const availabilityByDate = useMemo(() => {
    const map = new Map<string, WinterMarketAvailability>()
    for (const a of availability) map.set(a.date, a)
    return map
  }, [availability])

  const totalAmount = selectedDates.length * VENDOR_FEE_PER_DAY
  const requiresOwnTent = selectedDates.some(date => BRING_YOUR_OWN_TENT_DATES.includes(date))

  const isDateDisabled = (date: string) => {
    const a = availabilityByDate.get(date)
    const isBYOTent = BRING_YOUR_OWN_TENT_DATES.includes(date)
    const isManuallySoldOut = MANUAL_SOLD_OUT_DATES.includes(date)
    const hasBypass = bypassDates.includes(date)

    if (hasBypass) return false
    if (isManuallySoldOut) return true
    if (a?.isFull && !isBYOTent) return true
    return false
  }

  const toggleDate = (iso: string) => {
    if (isDateDisabled(iso)) return
    const isBYOTent = BRING_YOUR_OWN_TENT_DATES.includes(iso)
    setSelectedDates((prev) => {
      const isCurrentlySelected = prev.includes(iso)
      const newDates = isCurrentlySelected ? prev.filter((d) => d !== iso) : [...prev, iso]
      if (!isCurrentlySelected && isBYOTent) {
        setTimeout(() => {
          disclaimerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 100)
      }
      return newDates
    })
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (selectedDates.length === 0) return setError('Please select at least one date.')
    if (!form.liabilityAgreement) return setError('You must agree to the liability waiver.')

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/winter-market/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, selectedDates, bypassCode }),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error || 'Failed to create application')
      setClientSecret(data.clientSecret)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = "w-full px-4 py-3 bg-white border-2 border-sand-dune/80 hover:border-rosewood/40 focus:border-cypress focus:ring-2 focus:ring-chartreuse/40 rounded-xl focus:outline-none font-host-grotesk text-rosewood placeholder:text-rosewood/35 shadow-sm transition-all"
  const labelClass = "font-host-grotesk font-bold text-xs uppercase tracking-wider text-rosewood block mb-1.5"

  return (
    <div className="relative min-h-screen bg-plaster pb-20">
      <div className="absolute inset-0 opacity-50 pointer-events-none">
        <Image src={overlay} alt="" fill className="object-cover" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-16 max-w-3xl">
        <Link href="/winter-market" className="inline-flex items-center gap-2 text-rosewood/60 hover:text-rosewood font-host-grotesk text-sm mb-8 group bg-white px-4 py-2 rounded-full shadow-sm border border-rosewood/5 w-fit">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Market
        </Link>

        <div className="text-center mb-10">
          <h1 className="font-host-grotesk-narrow font-black text-4xl md:text-5xl text-rosewood leading-[0.95]">Apply to Vend</h1>
          <p className="font-host-grotesk text-rosewood/60 mt-3 max-w-md mx-auto">
            Select your dates, tell us about your booth, and secure your spot.
          </p>
        </div>

        {bypassDates.length > 0 && (
          <div className="mb-6 bg-cypress text-plaster rounded-2xl p-4 border-2 border-chartreuse shadow-md flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-chartreuse shrink-0" />
            <p className="font-host-grotesk text-sm font-semibold">
              Private access unlocked for:{' '}
              {bypassDates.map(d => formatDayLabel(d).date).join(', ')}
            </p>
          </div>
        )}

        <AnimatePresence>
          {success && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl p-8 border-2 border-chartreuse shadow-xl text-center mb-6">
              <div className="w-20 h-20 bg-chartreuse/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-cypress" />
              </div>
              <h2 className="font-host-grotesk-narrow font-black text-3xl text-rosewood">You&apos;re in!</h2>
              <p className="font-host-grotesk text-rosewood/60 mt-3 max-w-sm mx-auto">Payment received. A confirmation email is on its way. See you at The Streatery!</p>
              <Link href="/winter-market" className="mt-8 inline-flex items-center gap-2 bg-rosewood hover:bg-chartreuse text-plaster hover:text-grove px-8 py-3 rounded-xl font-host-grotesk font-bold transition-all">Back to Market</Link>
            </motion.div>
          )}
        </AnimatePresence>

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-henna text-plaster rounded-3xl p-6 sm:p-8 shadow-md border-2 border-henna/20">
              <h3 className="font-host-grotesk font-bold text-lg mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-hippie" /> What We Provide
              </h3>
              <div className="space-y-1.5 text-sm text-plaster/90">
                {MARKET_COPY.boothDetails.map((line, i) => (
                  <p key={i} className={line.startsWith('•') ? 'pl-4' : ''}>{line}</p>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl border-2 border-henna/10 shadow-sm overflow-hidden">
              <div className="bg-henna text-plaster p-5 sm:p-6 flex items-start gap-3">
                <div className="bg-plaster/20 p-2 rounded-xl mt-0.5"><Calendar className="w-5 h-5" /></div>
                <div>
                  <h2 className="font-host-grotesk font-bold text-xl">1. Select Your Dates</h2>
                  <p className="font-host-grotesk text-sm text-plaster/80 mt-1">Fee is ${VENDOR_FEE_PER_DAY}/night.</p>
                </div>
              </div>

              <div className="p-5 sm:p-6 bg-[#FFFCF8]">
                {loadingAvailability ? (
                  <div className="text-center py-8 text-henna/40"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {availability.map((a) => {
                      const { weekday, date } = formatDayLabel(a.date)
                      const isSelected = selectedDates.includes(a.date)
                      const disabled = isDateDisabled(a.date)
                      const hasBypass = bypassDates.includes(a.date)
                      const isBYOTent = BRING_YOUR_OWN_TENT_DATES.includes(a.date)

                      return (
                        <button key={a.date} type="button" onClick={() => toggleDate(a.date)} disabled={disabled}
                          className={`relative text-left p-3 sm:p-4 rounded-2xl border-2 transition-all duration-200 overflow-hidden group ${disabled ? 'border-rosewood/10 bg-rosewood/5 opacity-60 cursor-not-allowed' : isSelected ? 'border-chartreuse bg-chartreuse shadow-md scale-[1.02]' : 'border-rosewood/10 bg-white hover:border-henna/40 hover:bg-henna/5'}`}
                        >
                          {isSelected && <div className="absolute top-2 right-2 bg-grove text-chartreuse rounded-full p-0.5"><Check className="w-3 h-3" /></div>}
                          <p className={`font-host-grotesk text-[10px] uppercase tracking-wider font-bold ${isSelected ? 'text-grove/70' : 'text-rosewood/50'}`}>{weekday}</p>
                          <p className={`font-host-grotesk font-black text-lg ${isSelected ? 'text-grove' : 'text-rosewood'}`}>{date}</p>
                          <div className="mt-2 flex items-center gap-1.5">
                            <span className={`inline-block w-1.5 h-1.5 rounded-full ${disabled ? 'bg-poppy' : isSelected ? 'bg-grove' : isBYOTent && a.isFull ? 'bg-poppy' : 'bg-chartreuse'}`} />
                            <p className={`font-host-grotesk text-[11px] font-semibold ${isSelected ? 'text-grove/80' : disabled ? 'text-poppy' : 'text-rosewood/60'}`}>
                              {disabled
                                ? 'Sold Out'
                                : hasBypass
                                ? 'Private Access'
                                : isBYOTent && a.isFull
                                ? 'BYO Tent'
                                : `${a.spotsRemaining} left`}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="bg-henna/5 border-t border-henna/10 p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="bg-henna/10 p-2 rounded-lg"><MapPin className="w-4 h-4 text-henna" /></div>
                  <div>
                    <p className="font-host-grotesk font-bold text-sm text-rosewood">{VENUE_NAME}</p>
                    <p className="font-host-grotesk text-xs text-rosewood/60">106 SW 1st Ave, Gainesville, FL</p>
                  </div>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-henna/20 shadow-sm flex items-center gap-3 w-full sm:w-auto justify-between">
                  <span className="font-host-grotesk text-sm font-semibold text-rosewood/60">{selectedDates.length} night{selectedDates.length === 1 ? '' : 's'}</span>
                  <span className="font-host-grotesk font-black text-henna text-lg">${totalAmount}</span>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {requiresOwnTent && (
                <motion.div
                  ref={disclaimerRef}
                  initial={{ opacity: 0, height: 0, scale: 0.95 }}
                  animate={{ opacity: 1, height: 'auto', scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.95 }}
                  className="overflow-hidden"
                >
                  <div className="bg-poppy text-plaster rounded-3xl p-6 sm:p-8 shadow-xl border-4 border-poppy/30 relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none" />
                    <div className="flex items-start gap-4 relative z-10">
                      <div className="bg-white text-poppy p-3 rounded-2xl shrink-0 shadow-sm">
                        <AlertTriangle className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="font-host-grotesk font-black text-2xl mb-2 uppercase tracking-wide">
                          ATTENTION: Bring Your Own Setup
                        </h3>
                        <p className="font-host-grotesk text-base leading-relaxed mb-4">
                          You have selected a date where our Bazaar47 booths are sold out. You can still vend, but you must bring your own equipment.
                        </p>
                        <div className="bg-plaster text-poppy p-4 rounded-xl text-sm flex items-start gap-3 shadow-inner">
                          <Tent className="w-6 h-6 shrink-0 mt-0.5" />
                          <p className="font-bold">
                            You must bring your own tent, table, and display setup. We will not be able to provide an 8x8 booth, table, or electricity on these specific dates.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-white rounded-3xl border-2 border-cypress/10 shadow-sm overflow-hidden">
              <div className="bg-cypress text-plaster p-5 sm:p-6 flex items-start gap-3">
                <div className="bg-plaster/20 p-2 rounded-xl mt-0.5"><Sparkles className="w-5 h-5 text-chartreuse" /></div>
                <div>
                  <h2 className="font-host-grotesk font-bold text-xl">2. Your Booth Details</h2>
                  <p className="font-host-grotesk text-sm text-plaster/80 mt-1">Tell us who you are and what you&apos;re bringing.</p>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div><label className={labelClass}>Full Name <span className="text-poppy">*</span></label><input type="text" name="fullName" value={form.fullName} onChange={handleChange} required className={inputClass} /></div>
                  <div><label className={labelClass}>Preferred Name</label><input type="text" name="preferredName" value={form.preferredName} onChange={handleChange} placeholder="What should we call you?" className={inputClass} /></div>
                  <div><label className={labelClass}>Pronouns</label><input type="text" name="pronouns" value={form.pronouns} onChange={handleChange} placeholder="e.g. she/her, they/them" className={inputClass} /></div>
                  <div><label className={labelClass}>Business Name <span className="text-poppy">*</span></label><input type="text" name="businessName" value={form.businessName} onChange={handleChange} required placeholder="Exactly as written for flyers" className={inputClass} /></div>
                </div>

                <hr className="border-rosewood/5" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div><label className={labelClass}>Phone Number <span className="text-poppy">*</span></label><input type="tel" name="phone" value={form.phone} onChange={handleChange} required className={inputClass} /></div>
                  <div><label className={labelClass}>Email <span className="text-poppy">*</span></label><input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} /></div>
                  <div><label className={labelClass}>Instagram Handle <span className="text-poppy">*</span></label><input type="text" name="instagram" value={form.instagram} onChange={handleChange} required placeholder="@handle" className={inputClass} /></div>
                  <div><label className={labelClass}>What city do you live in? <span className="text-poppy">*</span></label><input type="text" name="city" value={form.city} onChange={handleChange} required className={inputClass} /></div>
                </div>

                <hr className="border-rosewood/5" />

                <div>
                  <label className={labelClass}>What kind of goods and products do you plan on vending? <span className="text-poppy">*</span></label>
                  <textarea name="products" value={form.products} onChange={handleChange} rows={3} required className={`${inputClass} resize-none`} />
                </div>

                <div>
                  <label className={labelClass}>What are the general price points for your products? <span className="text-poppy">*</span></label>
                  <input type="text" name="pricePoints" value={form.pricePoints} onChange={handleChange} required placeholder="e.g. $5-25, $30-50" className={inputClass} />
                </div>

                <div>
                  <label className={labelClass}>Please submit photos of your booth setup (Optional)</label>
                  <p className="text-xs text-rosewood/50 mb-2">We highly recommend providing a link to photos from social media or your website to help your application stand out.</p>
                  <input type="url" name="portfolioLink" value={form.portfolioLink} onChange={handleChange} placeholder="https://..." className={inputClass} />
                </div>

                <hr className="border-rosewood/5" />

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className={labelClass}>Are you sensitive to sound? Do you need to be set up further from the stages? <span className="text-poppy">*</span></label>
                    <select name="soundSensitivity" value={form.soundSensitivity} onChange={handleChange} required className={inputClass}>
                      <option value="no">No</option>
                      <option value="yes">Yes</option>
                      <option value="other">Other (explain in accessibility)</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Do you have any accessibility needs? <span className="text-poppy">*</span></label>
                    <textarea name="accessibilityNeeds" value={form.accessibilityNeeds} onChange={handleChange} required rows={2} className={`${inputClass} resize-none`} />
                  </div>

                  <div>
                    <label className={labelClass}>Are you okay with us posting a vendor highlight of you on our social media and website? <span className="text-poppy">*</span></label>
                    <select name="consentHighlight" value={form.consentHighlight} onChange={handleChange} required className={inputClass}>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Do you consent to Bazaar47 / Big media teams taking photos and/or videos of you during the Winter Market Series and using them on our social media, website, or promotional content? <span className="text-poppy">*</span>
                    </label>
                    <select name="consentMedia" value={form.consentMedia} onChange={handleChange} required className={inputClass}>
                      <option value="yes">Yes, I consent</option>
                      <option value="no">No, I do not consent</option>
                    </select>
                  </div>
                </div>

                <div className="bg-sand-dune/30 rounded-2xl p-4 sm:p-5 border border-sand-dune/60">
                  <p className="font-host-grotesk font-bold text-sm text-rosewood mb-3">
                    Do you need any of the following?
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      ['needsElectricity', 'Electricity hookup'],
                      ['needsExtensionCord', 'Extension cord for lights'],
                    ].map(([key, label]) => {
                      const isChecked = form[key as keyof typeof form] as boolean
                      return (
                        <label
                          key={key}
                          className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-cypress text-plaster shadow-sm'
                              : 'bg-white text-rosewood hover:bg-white/80 border border-rosewood/5'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors ${
                            isChecked ? 'bg-chartreuse border-chartreuse' : 'border-rosewood/20 bg-white'
                          }`}>
                            {isChecked && <Check className="w-3.5 h-3.5 text-cypress" />}
                          </div>
                          <input type="checkbox" name={key} checked={isChecked} onChange={handleChange} className="sr-only" />
                          <span className="font-host-grotesk font-semibold text-sm">{label}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-sand-dune/30 rounded-2xl p-4 sm:p-5 mt-4 border-2 border-sand-dune/60">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div className={`w-6 h-6 shrink-0 rounded flex items-center justify-center border-2 mt-0.5 transition-colors ${form.liabilityAgreement ? 'bg-cypress border-cypress' : 'border-rosewood/30 bg-white'}`}>
                      {form.liabilityAgreement && <Check className="w-4 h-4 text-chartreuse" />}
                    </div>
                    <input type="checkbox" name="liabilityAgreement" checked={form.liabilityAgreement} onChange={handleChange} className="sr-only" />
                    <span className="font-host-grotesk text-sm text-rosewood/80 leading-relaxed">
                      As a vendor, I acknowledge that I am solely responsible for my merchandise and personal property. I agree that Bazaar47, Big: Culture & Arts Festival and the City of Gainesville is not liable for any loss, damage, or theft of my goods. <span className="text-poppy">*</span>
                    </span>
                  </label>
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
              <button type="submit" disabled={isSubmitting || selectedDates.length === 0}
                className="w-full bg-rosewood hover:bg-chartreuse text-plaster hover:text-grove font-host-grotesk font-bold text-lg py-5 rounded-2xl transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-3 shadow-lg group"
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                {isSubmitting ? 'Creating order...' : `Checkout — $${totalAmount}`}
              </button>
            ) : (
              <div className="pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#295211', colorBackground: '#ffffff', colorText: '#341B1C', fontFamily: 'Host Grotesk, sans-serif' } } }} key={clientSecret}>
                  <CheckoutForm clientSecret={clientSecret} totalAmount={totalAmount} onSuccess={() => setSuccess(true)} onError={(m) => setError(m)} />
                </Elements>
                <button type="button" onClick={() => { setClientSecret(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="w-full text-center mt-4 text-rosewood/50 hover:text-rosewood font-host-grotesk text-sm font-semibold transition-colors">
                  ← Edit application details
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  )
}