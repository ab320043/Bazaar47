// app/api/send-youth-market-email/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { YouthMarketConfirmation } from '@/app/components/email/youth-market-confirmation'
import { getYouthApplicationById } from '@/lib/storage/youth-market'

const resend = new Resend(process.env.NEXT_PUBLIC_RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { applicationId } = await request.json()
    if (!applicationId) return NextResponse.json({ error: 'Missing applicationId' }, { status: 400 })
    if (!process.env.NEXT_PUBLIC_RESEND_API_KEY) {
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 })
    }

    const app = await getYouthApplicationById(applicationId)
    if (!app) return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    if (app.paymentStatus !== 'paid') {
      return NextResponse.json({ error: 'Application not paid' }, { status: 400 })
    }

    const { error } = await resend.emails.send({
      from: 'Bazaar47 <info@bazaar47.com>',
      to: [app.email],
      subject: `🎉 You're confirmed as a Youth Vendor — Downtown Winter Market Dec 26!`,
      react: YouthMarketConfirmation({ application: app }),
      text: `Thank you ${app.businessName}! Your youth vendor booth for December 26th is confirmed.\n\nSetup: 3:00 PM\nMarket: 4:00 PM - 10:00 PM\nLocation: The Streatery, 106 SW 1st Ave`,
    })

    if (error) {
      console.error('Resend youth email error:', error)
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Send youth email error:', error)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}