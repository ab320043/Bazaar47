// app/api/winter-market/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import {
  getApplicationById,
  updateApplication,
} from '@/lib/storage/winter-market'
import {
  getNyeOrderById,
  updateNyeOrder,
} from '@/lib/storage/nye-party'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bazaar47.com'

export async function POST(request: NextRequest) {
  const sig = request.headers.get('stripe-signature')
  const secret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !secret) {
    console.error('Webhook missing signature or secret')
    return NextResponse.json(
      { error: 'Missing signature or secret' },
      { status: 400 }
    )
  }

  // CRITICAL: Raw text body for signature verification
  const body = await request.text()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, secret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      {
        error: `Webhook Error: ${
          err instanceof Error ? err.message : 'Unknown'
        }`,
      },
      { status: 400 }
    )
  }

  try {
    // ============================================
    // PAYMENT SUCCEEDED
    // ============================================
    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent
      const type = intent.metadata.type

      // ---- WINTER MARKET VENDOR ----
      if (type === 'winter-market-vendor') {
        const applicationId = intent.metadata.applicationId
        if (!applicationId) {
          return NextResponse.json({ received: true })
        }

        console.log('Webhook: Winter Market payment succeeded:', applicationId)

        const app = await getApplicationById(applicationId)
        if (!app) {
          console.warn('Webhook: Winter Market app not found:', intent.id)
          return NextResponse.json({ received: true })
        }

        await updateApplication(applicationId, {
          paymentStatus: 'paid',
          stripePaymentIntentId: intent.id,
          totalPaid: intent.amount / 100,
          holdExpiresAt: undefined,
        })

        // Fire Winter Market confirmation email (non-blocking)
        try {
          await fetch(`${SITE_URL}/api/send-winter-market-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ applicationId }),
          })
        } catch (err) {
          console.error('Failed to trigger Winter Market email:', err)
        }

        return NextResponse.json({ received: true })
      }

      // ---- NYE PARTY TICKET ----
      if (type === 'nye-party-ticket') {
        const orderId = intent.metadata.orderId
        if (!orderId) {
          return NextResponse.json({ received: true })
        }

        console.log('Webhook: NYE Party payment succeeded:', orderId)

        const order = await getNyeOrderById(orderId)
        if (!order) {
          console.warn('Webhook: NYE order not found:', intent.id)
          return NextResponse.json({ received: true })
        }

        await updateNyeOrder(orderId, {
          paymentStatus: 'paid',
          stripePaymentIntentId: intent.id,
          totalPaid: intent.amount / 100,
          holdExpiresAt: undefined,
        })

        // Fire NYE confirmation email (non-blocking)
        try {
          await fetch(`${SITE_URL}/api/send-nye-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId }),
          })
        } catch (err) {
          console.error('Failed to trigger NYE email:', err)
        }

        return NextResponse.json({ received: true })
      }

      // Unknown payment type — ignore safely
      return NextResponse.json({ received: true })
    }

    // ============================================
    // PAYMENT FAILED OR CANCELED
    // ============================================
    if (
      event.type === 'payment_intent.payment_failed' ||
      event.type === 'payment_intent.canceled'
    ) {
      const intent = event.data.object as Stripe.PaymentIntent
      const type = intent.metadata.type

      if (type === 'winter-market-vendor') {
        const applicationId = intent.metadata.applicationId
        if (applicationId) {
          await updateApplication(applicationId, {
            paymentStatus: 'expired',
            holdExpiresAt: undefined,
          })
        }
      }

      if (type === 'nye-party-ticket') {
        const orderId = intent.metadata.orderId
        if (orderId) {
          await updateNyeOrder(orderId, {
            paymentStatus: 'expired',
            holdExpiresAt: undefined,
          })
        }
      }

      return NextResponse.json({ received: true })
    }

    // All other Stripe events — acknowledge
    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Webhook handler error:', err)
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }
}