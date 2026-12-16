// app/winter-market/youth-apply/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Loader2, AlertCircle, CheckCircle2, CreditCard,
  Lock, Sparkles, Check, ShieldCheck
} from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements, PaymentElement, useStripe, useElements,
} from '@stripe/react-stripe-js'
import overlay from '@/assets/newAssets/overlay.png'
import { YOUTH_PRICING, YOUTH_COPY } from '@/data/youth-market'
import { VENUE_NAME } from '@/data/winter-market'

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
          return_url: `${window.location.origin}/winter-market/youth-apply?success=true`,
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

export default function YouthMarketApplyPage() {
  const [form, setForm] = useState({
    fullName: '',
    preferredName: '',
    pronouns: '',
    age: '',
    grade: '',
    gradeLevel: 'elementary' as keyof typeof YOUTH_PRICING,
    businessName: '',
    phone: '',
    email: '',
    instagram: '',
    city: '',
    products: '',
    pricePoints: '',
    portfolioLink: '',
    parentGuardianName: '',
    parentGuardianPhone: '',
    needsElectricity: false,
    needsExtensionCord: false,
    consentHighlight: 'yes',
    consentMedia: 'yes',
    liabilityAgreement: false,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const totalAmount = YOUTH_PRICING[form.gradeLevel].price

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

    if (!form.fullName.trim()) return setError('Full name is required.')
    if (!form.age || Number(form.age) < 5) return setError('Please enter a valid age.')
    if (!form.grade.trim()) return setError('Please enter your grade.')
    if (!form.businessName.trim()) return setError('Business/Artist name is required.')
    if (!form.phone.trim()) return setError('Phone number is required.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Please enter a valid email.')
    }
    if (!form.instagram.trim()) return setError('Instagram handle is required.')
    if (!form.city.trim()) return setError('Please enter your city.')
    if (!form.products.trim()) return setError('Please describe what you sell.')
    if (!form.pricePoints.trim()) return setError('Please enter your price points.')
    if (!form.liabilityAgreement) return setError('You must agree to the liability waiver.')

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/youth-market/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: Number(form.age),
        }),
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

  const inputClass =
    'w-full px-4 py-3 bg-white border-2 border-sand-dune/80 hover:border-rosewood/40 focus:border-cypress focus:ring-2 focus:ring-chartreuse/40 rounded-xl focus:outline-none font-host-grotesk text-rosewood placeholder:text-rosewood/35 shadow-sm transition-all'
  const labelClass =
    'font-host-grotesk font-bold text-xs uppercase tracking-wider text-rosewood block mb-1.5'

  return (
    <div className="relative min-h-screen bg-plaster pb-20">
      <div className="absolute inset-0 opacity-50 pointer-events-none">
        <Image src={overlay} alt="" fill className="object-cover" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 md:px-8 py-12 md:py-16 max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-rosewood/60 hover:text-rosewood font-host-grotesk text-sm mb-8 group bg-white px-4 py-2 rounded-full shadow-sm border border-rosewood/5 w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-hippie text-rosewood px-4 py-1.5 rounded-full mb-4">
            {/* <GraduationCap className="w-4 h-4" /> */}
            <span className="font-host-grotesk text-xs font-bold uppercase tracking-wider">
              {YOUTH_COPY.subtitle}
            </span>
          </div>
          <h1 className="font-host-grotesk-narrow font-black text-4xl md:text-5xl text-rosewood leading-[0.95]">
            {YOUTH_COPY.title}
          </h1>
          <p className="font-host-grotesk text-rosewood/60 mt-3 max-w-md mx-auto">
            {YOUTH_COPY.intro}
          </p>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 border-2 border-chartreuse shadow-xl text-center mb-6"
            >
              <div className="w-20 h-20 bg-chartreuse/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-cypress" />
              </div>
              <h2 className="font-host-grotesk-narrow font-black text-3xl text-rosewood">
                You&apos;re in! 🎉
              </h2>
              <p className="font-host-grotesk text-rosewood/60 mt-3 max-w-sm mx-auto">
                Payment received. Your youth vendor confirmation is on its way to your inbox. See you at The Streatery!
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

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* ============================================
                OBVIOUS "WHICH SECTION" PICKER
                ============================================ */}
            <div className="bg-grove rounded-3xl p-5 sm:p-6 border-4 border-chartreuse shadow-xl">
              <div className="text-center mb-5">
                <p className="font-host-grotesk text-[10px] sm:text-xs uppercase tracking-[0.25em] text-chartreuse font-black mb-1">
                  Step 1 of 3
                </p>
                <h2 className="font-host-grotesk-narrow font-black text-xl sm:text-2xl text-plaster uppercase tracking-wide">
                  Which Youth Section Are You Applying To?
                </h2>
                <p className="font-host-grotesk text-sm text-plaster/70 mt-1">
                  Tap your grade level below — this sets your booth fee.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(YOUTH_PRICING) as Array<keyof typeof YOUTH_PRICING>).map((key) => {
                  const tier = YOUTH_PRICING[key]
                  const isActive = form.gradeLevel === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, gradeLevel: key }))}
                      className={`relative rounded-2xl p-4 sm:p-5 text-center border-4 transition-all duration-200 ${
                        isActive
                          ? 'bg-chartreuse border-plaster text-grove shadow-lg scale-[1.03]'
                          : 'bg-plaster/10 border-plaster/20 text-plaster hover:bg-plaster/20 hover:border-plaster/40'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute -top-2.5 -right-2.5 bg-grove text-chartreuse rounded-full p-1.5 border-2 border-chartreuse shadow-md">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                      <p className={`font-host-grotesk text-[11px] uppercase tracking-wider font-black ${isActive ? 'text-grove/70' : 'text-chartreuse'}`}>
                        {tier.label}
                      </p>
                      <p className="font-host-grotesk-narrow font-black text-3xl mt-1">
                        ${tier.price}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* What We Provide */}
            <div className="bg-henna text-plaster rounded-3xl p-6 sm:p-8 shadow-md border-2 border-henna/20">
              <h3 className="font-host-grotesk font-bold text-lg mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-hippie" /> What We Provide
              </h3>
              <div className="space-y-1.5 text-sm text-plaster/90">
                {YOUTH_COPY.boothDetails.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>

            {/* Form fields */}
            <div className="bg-white rounded-3xl border-2 border-cypress/10 shadow-sm overflow-hidden">
              <div className="bg-cypress text-plaster p-5 sm:p-6 flex items-start gap-3">
                <div className="bg-plaster/20 p-2 rounded-xl mt-0.5">
                  {/* <GraduationCap className="w-5 h-5 text-chartreuse" /> */}
                </div>
                <div>
                  <h2 className="font-host-grotesk font-bold text-xl">Youth Vendor Details</h2>
                  <p className="font-host-grotesk text-sm text-plaster/80 mt-1">
                    Saturday, December 26 · {VENUE_NAME}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className={labelClass}>Full Name <span className="text-poppy">*</span></label>
                    <input type="text" name="fullName" value={form.fullName} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Preferred Name</label>
                    <input type="text" name="preferredName" value={form.preferredName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Pronouns</label>
                    <input type="text" name="pronouns" value={form.pronouns} onChange={handleChange} placeholder="e.g. she/her, they/them" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Age <span className="text-poppy">*</span></label>
                    <input type="number" name="age" min={5} max={25} value={form.age} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>What grade are you in? <span className="text-poppy">*</span></label>
                    <input type="text" name="grade" value={form.grade} onChange={handleChange} required placeholder="e.g. 3rd Grade, 8th Grade, 11th Grade" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Business Name <span className="text-poppy">*</span></label>
                    <input type="text" name="businessName" value={form.businessName} onChange={handleChange} required className={inputClass} />
                  </div>
                </div>

                <hr className="border-rosewood/5" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className={labelClass}>Phone Number <span className="text-poppy">*</span></label>
                    <input type="tel" name="phone" value={form.phone} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Email <span className="text-poppy">*</span></label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Instagram Handle <span className="text-poppy">*</span></label>
                    <input type="text" name="instagram" value={form.instagram} onChange={handleChange} required placeholder="@handle" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>City <span className="text-poppy">*</span></label>
                    <input type="text" name="city" value={form.city} onChange={handleChange} required className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Parent/Guardian Name</label>
                    <input type="text" name="parentGuardianName" value={form.parentGuardianName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Parent/Guardian Phone</label>
                    <input type="tel" name="parentGuardianPhone" value={form.parentGuardianPhone} onChange={handleChange} className={inputClass} />
                  </div>
                </div>

                <hr className="border-rosewood/5" />

                <div>
                  <label className={labelClass}>What are you selling? <span className="text-poppy">*</span></label>
                  <textarea name="products" value={form.products} onChange={handleChange} rows={3} required className={`${inputClass} resize-none`} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className={labelClass}>Price Points <span className="text-poppy">*</span></label>
                    <input type="text" name="pricePoints" value={form.pricePoints} onChange={handleChange} required placeholder="e.g. $3-$15" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Portfolio / Photos Link (Optional)</label>
                    <input type="url" name="portfolioLink" value={form.portfolioLink} onChange={handleChange} placeholder="https://..." className={inputClass} />
                  </div>
                </div>

                {/* Consents */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className={labelClass}>
                      Are you okay with us posting a youth vendor highlight of you on our social media and website? <span className="text-poppy">*</span>
                    </label>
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

                {/* Needs — electricity only, no table/tent */}
                {/* <div className="bg-sand-dune/30 rounded-2xl p-4 border border-sand-dune/60">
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
                </div> */}

                {/* Liability */}
                <div className="bg-sand-dune/30 rounded-2xl p-4 sm:p-5 border-2 border-sand-dune/60">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div className={`w-6 h-6 shrink-0 rounded flex items-center justify-center border-2 mt-0.5 transition-colors ${form.liabilityAgreement ? 'bg-cypress border-cypress' : 'border-rosewood/30 bg-white'}`}>
                      {form.liabilityAgreement && <Check className="w-4 h-4 text-chartreuse" />}
                    </div>
                    <input type="checkbox" name="liabilityAgreement" checked={form.liabilityAgreement} onChange={handleChange} className="sr-only" />
                    <span className="font-host-grotesk text-sm text-rosewood/80 leading-relaxed">
                      As a youth vendor, I acknowledge that I am responsible for my merchandise and personal property. I agree that Bazaar47, Big: Culture & Arts Festival, and the City of Gainesville are not liable for any loss, damage, or theft of my goods. <span className="text-poppy">*</span>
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
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-rosewood hover:bg-chartreuse text-plaster hover:text-grove font-host-grotesk font-bold text-lg py-5 rounded-2xl transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-3 shadow-lg group"
              >
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                {isSubmitting ? 'Creating order...' : `Checkout — $${totalAmount}`}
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
                        colorPrimary: '#295211',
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
                  className="w-full text-center mt-4 text-rosewood/50 hover:text-rosewood font-host-grotesk text-sm font-semibold transition-colors"
                >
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