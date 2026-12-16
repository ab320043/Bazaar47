// app/api/admin/youth-market/refund/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isAdminAuthenticated } from '@/lib/admin/auth'
import {
  getYouthApplicationById,
  updateYouthApplication,
} from '@/lib/storage/youth-market'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-06-24.dahlia' as Stripe.StripeConfig['apiVersion'],
})

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { applicationId } = await request.json()
    if (!applicationId) return NextResponse.json({ error: 'applicationId required' }, { status: 400 })

    const app = await getYouthApplicationById(applicationId)
    if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (app.paymentStatus !== 'paid') {
      return NextResponse.json({ error: `Cannot refund: status is ${app.paymentStatus}` }, { status: 400 })
    }
    if (!app.stripePaymentIntentId) {
      return NextResponse.json({ error: 'No payment intent on record' }, { status: 400 })
    }

    const refund = await stripe.refunds.create({
      payment_intent: app.stripePaymentIntentId,
      reason: 'requested_by_customer',
    })

    await updateYouthApplication(app.id, { paymentStatus: 'refunded' })

    return NextResponse.json({ success: true, refundId: refund.id })
  } catch (error) {
    console.error('Youth refund error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Refund failed' },
      { status: 500 }
    )
  }
}