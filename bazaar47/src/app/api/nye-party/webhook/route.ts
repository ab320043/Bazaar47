// app/api/nye-party/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import {
  getNyeOrderById,
  updateNyeOrder,
} from '@/lib/storage/nye-party'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const sig = request.headers.get('stripe-signature')
  // Use the same webhook secret or add NYE_STRIPE_WEBHOOK_SECRET
  const secret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !secret) {
    return NextResponse.json({ error: 'Missing signature or secret' }, { status: 400 })
  }

  const body = await request.text()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, secret)
  } catch (err) {
    console.error('NYE Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent
      if (intent.metadata.type !== 'nye-party-ticket') {
        return NextResponse.json({ received: true })
      }

      const orderId = intent.metadata.orderId
      if (!orderId) return NextResponse.json({ received: true })

      const order = await getNyeOrderById(orderId)
      if (!order) {
        console.warn('NYE Webhook: order not found', intent.id)
        return NextResponse.json({ received: true })
      }

      await updateNyeOrder(orderId, {
        paymentStatus: 'paid',
        stripePaymentIntentId: intent.id,
        totalPaid: intent.amount / 100,
        holdExpiresAt: undefined,
      })

      // Trigger confirmation email
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bazaar47.com'}/api/send-nye-email`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId }),
          }
        )
      } catch (err) {
        console.error('Failed to trigger NYE email:', err)
      }
    }

    if (
      event.type === 'payment_intent.payment_failed' ||
      event.type === 'payment_intent.canceled'
    ) {
      const intent = event.data.object as Stripe.PaymentIntent
      if (intent.metadata.type !== 'nye-party-ticket') {
        return NextResponse.json({ received: true })
      }
      const orderId = intent.metadata.orderId
      if (orderId) {
        await updateNyeOrder(orderId, {
          paymentStatus: 'expired',
          holdExpiresAt: undefined,
        })
      }
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('NYE Webhook handler error:', err)
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 })
  }
}