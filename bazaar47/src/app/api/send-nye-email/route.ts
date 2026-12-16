// app/api/send-nye-email/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { NyeConfirmation } from '@/app/components/email/nye-confirmation'
import { getNyeOrderById } from '@/lib/storage/nye-party'

const resend = new Resend(process.env.NEXT_PUBLIC_RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json()
    if (!orderId) return NextResponse.json({ error: 'Missing orderId' }, { status: 400 })
    if (!process.env.NEXT_PUBLIC_RESEND_API_KEY) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })
    }

    const order = await getNyeOrderById(orderId)
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    if (order.paymentStatus !== 'paid') {
      return NextResponse.json({ error: 'Order not paid' }, { status: 400 })
    }

    const { error } = await resend.emails.send({
      from: 'Bazaar47 <info@bazaar47.com>',
      to: [order.email],
      subject: `🎉 You're in: Bazaar47 New Year's Eve Party 2027!`,
      react: NyeConfirmation({ order }),
      text: `You're confirmed for Bazaar47 New Year's Eve Party!\nOrder #: ${order.orderNumber}\nGuests: ${order.quantity}\nDec 31 – Jan 1 · 8 PM – 1 AM\n60 SW 2nd St, Gainesville, FL\n\nDress Code: NOWHERE 2 WEAR IT!!\nBall drop @ midnight with Ananda!`,
    })

    if (error) {
      console.error('Resend NYE error:', error)
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Send NYE email error:', error)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}