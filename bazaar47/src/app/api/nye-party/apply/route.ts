// app/api/nye-party/apply/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import {
  createNyeOrder,
  updateNyeOrder,
} from '@/lib/storage/nye-party'
import { NYE_CONFIG } from '@/data/nye-party'
import type { NyeTicketPayload } from '@/types/nye-party'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as NyeTicketPayload

    // ---- Validation ----
    if (!body.fullName?.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 })
    }
    if (!isValidEmail(body.email || '')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }
    if (!body.instagram?.trim()) {
      return NextResponse.json({ error: 'Instagram handle is required' }, { status: 400 })
    }
    if (!body.city?.trim()) {
      return NextResponse.json({ error: 'City is required' }, { status: 400 })
    }

    const quantity = Math.floor(Number(body.quantity) || 1)
    if (quantity < 1 || quantity > NYE_CONFIG.maxTicketsPerOrder) {
      return NextResponse.json(
        { error: `Quantity must be between 1 and ${NYE_CONFIG.maxTicketsPerOrder}` },
        { status: 400 }
      )
    }

    const unitPrice = NYE_CONFIG.presalePrice
    const totalPaid = quantity * unitPrice
    const amountCents = totalPaid * 100

    const now = Date.now()
    const holdExpiresAt = new Date(
      now + NYE_CONFIG.holdDurationMinutes * 60 * 1000
    ).toISOString()

    const orderNumber = `NYE-${Date.now().toString(36).toUpperCase()}`

    // ---- Create Pending Order ----
    const order = await createNyeOrder({
      fullName: body.fullName.trim(),
      email: body.email.trim().toLowerCase(),
      instagram: body.instagram.trim(),
      city: body.city.trim(),
      songRequest: body.songRequest?.trim() || undefined,
      quantity,
      unitPrice,
      totalPaid,
      paymentStatus: 'pending',
      orderNumber,
      holdExpiresAt,
    })

    // ---- Create Stripe PaymentIntent ----
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      receipt_email: order.email,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        type: 'nye-party-ticket',
        quantity: String(quantity),
      },
      description: `Bazaar47 NYE Party — ${quantity} ticket${quantity === 1 ? '' : 's'}`,
    })

    await updateNyeOrder(order.id, {
      stripePaymentIntentId: paymentIntent.id,
    })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      clientSecret: paymentIntent.client_secret,
      amount: amountCents,
    })
  } catch (error) {
    console.error('NYE apply error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    )
  }
}