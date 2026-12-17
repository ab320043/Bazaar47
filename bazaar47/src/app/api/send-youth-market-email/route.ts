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
      // Primary contact is the parent / caregiver
      to: [app.parentGuardianEmail],
      subject: `🎉 Youth Vendor Confirmed — Downtown Winter Market Dec 26!`,
      react: YouthMarketConfirmation({ application: app }),
      text: `Thank you ${app.parentGuardianName}! ${app.youthName}'s youth vendor booth for December 26th is confirmed.\n\nSetup: 3:00 PM\nMarket: 4:00 PM - 6:00 PM\nLocation: The Streatery, 106 SW 1st Ave\n\nA parent/caregiver must stay for the entire market.`,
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