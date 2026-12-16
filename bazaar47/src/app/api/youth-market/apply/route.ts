// app/api/youth-market/apply/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import {
  getAllYouthApplications,
  createYouthApplication,
  updateYouthApplication,
} from '@/lib/storage/youth-market'
import {
  YOUTH_MAX_BOOTHS,
  YOUTH_PRICING,
  YOUTH_HOLD_MINUTES,
} from '@/data/youth-market'
import type { YouthMarketPayload } from '@/types/youth-market'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as YouthMarketPayload

    if (!body.fullName?.trim()) return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    if (!body.businessName?.trim()) return NextResponse.json({ error: 'Business name is required' }, { status: 400 })
    if (!body.phone?.trim()) return NextResponse.json({ error: 'Phone is required' }, { status: 400 })
    if (!isValidEmail(body.email || '')) return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    if (!body.instagram?.trim()) return NextResponse.json({ error: 'Instagram is required' }, { status: 400 })
    if (!body.city?.trim()) return NextResponse.json({ error: 'City is required' }, { status: 400 })
    if (!body.products?.trim()) return NextResponse.json({ error: 'Products description is required' }, { status: 400 })
    if (!body.pricePoints?.trim()) return NextResponse.json({ error: 'Price points are required' }, { status: 400 })
    if (!body.grade?.trim()) return NextResponse.json({ error: 'Grade is required' }, { status: 400 })
    if (!body.gradeLevel || !(body.gradeLevel in YOUTH_PRICING)) {
      return NextResponse.json({ error: 'Invalid grade level' }, { status: 400 })
    }
    if (!body.age || body.age < 5 || body.age > 25) {
      return NextResponse.json({ error: 'Please enter a valid age' }, { status: 400 })
    }
    if (!body.consentHighlight) return NextResponse.json({ error: 'Highlight consent is required' }, { status: 400 })
    if (!body.consentMedia) return NextResponse.json({ error: 'Media consent is required' }, { status: 400 })
    if (!body.liabilityAgreement) return NextResponse.json({ error: 'You must agree to the liability waiver' }, { status: 400 })
    if (body.portfolioLink?.trim() && !isValidUrl(body.portfolioLink)) {
      return NextResponse.json({ error: 'Please provide a valid portfolio URL' }, { status: 400 })
    }

    const applications = await getAllYouthApplications()
    const now = Date.now()
    const activeCount = applications.filter((a) => {
      if (a.paymentStatus === 'paid') return true
      if (a.paymentStatus === 'pending' && a.holdExpiresAt) {
        return new Date(a.holdExpiresAt).getTime() > now
      }
      return false
    }).length

    if (activeCount >= YOUTH_MAX_BOOTHS) {
      return NextResponse.json(
        { error: 'Sorry, youth vendor booths for Dec 26 are currently full.' },
        { status: 409 }
      )
    }

    const priceInfo = YOUTH_PRICING[body.gradeLevel]
    const amountCents = priceInfo.price * 100
    const holdExpiresAt = new Date(
      now + YOUTH_HOLD_MINUTES * 60 * 1000
    ).toISOString()

    const application = await createYouthApplication({
      fullName: body.fullName.trim(),
      preferredName: body.preferredName?.trim() || undefined,
      pronouns: body.pronouns?.trim() || undefined,
      age: Number(body.age),
      grade: body.grade.trim(),
      gradeLevel: body.gradeLevel,
      businessName: body.businessName.trim(),
      phone: body.phone.trim(),
      email: body.email.trim().toLowerCase(),
      instagram: body.instagram.trim(),
      city: body.city.trim(),
      products: body.products.trim(),
      pricePoints: body.pricePoints.trim(),
      portfolioLink: body.portfolioLink?.trim() || undefined,
      parentGuardianName: body.parentGuardianName?.trim() || undefined,
      parentGuardianPhone: body.parentGuardianPhone?.trim() || undefined,
      needsElectricity: !!body.needsElectricity,
      needsExtensionCord: !!body.needsExtensionCord,
      consentHighlight: body.consentHighlight,
      consentMedia: body.consentMedia,
      liabilityAgreement: body.liabilityAgreement,
      paymentStatus: 'pending',
      holdExpiresAt,
      totalPaid: priceInfo.price,
    })

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      receipt_email: application.email,
      metadata: {
        applicationId: application.id,
        type: 'youth-market-vendor',
        gradeLevel: body.gradeLevel,
      },
      description: `Downtown Winter Market Youth Vendor — ${priceInfo.label}`,
    })

    await updateYouthApplication(application.id, {
      stripePaymentIntentId: paymentIntent.id,
    })

    return NextResponse.json({
      success: true,
      applicationId: application.id,
      clientSecret: paymentIntent.client_secret,
      amount: amountCents,
    })
  } catch (error) {
    console.error('Youth market apply error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create application' },
      { status: 500 }
    )
  }
}