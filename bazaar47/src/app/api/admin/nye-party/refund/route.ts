// app/api/admin/nye-party/refund/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isAdminAuthenticated } from '@/lib/admin/auth'
import { getNyeOrderById, updateNyeOrder } from '@/lib/storage/nye-party'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { orderId } = await request.json()
    if (!orderId) return NextResponse.json({ error: 'orderId required' }, { status: 400 })

    const order = await getNyeOrderById(orderId)
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    if (order.paymentStatus !== 'paid') {
      return NextResponse.json({ error: `Cannot refund: status is ${order.paymentStatus}` }, { status: 400 })
    }
    if (!order.stripePaymentIntentId) {
      return NextResponse.json({ error: 'No payment intent on record' }, { status: 400 })
    }

    const refund = await stripe.refunds.create({
      payment_intent: order.stripePaymentIntentId,
      reason: 'requested_by_customer',
    })

    await updateNyeOrder(order.id, { paymentStatus: 'refunded' })

    return NextResponse.json({ success: true, refundId: refund.id })
  } catch (error) {
    console.error('NYE refund error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Refund failed' },
      { status: 500 }
    )
  }
}