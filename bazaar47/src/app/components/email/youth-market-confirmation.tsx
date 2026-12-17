// app/components/email/youth-market-confirmation.tsx
import * as React from 'react'
import type { YouthMarketApplication } from '@/types/youth-market'
import { YOUTH_PRICING, YOUTH_HOURS, YOUTH_SETUP_TIME } from '@/data/youth-market'

export function YouthMarketConfirmation({
  application,
}: {
  application: YouthMarketApplication
}) {
  const formatGCal = (date: Date) => date.toISOString().replace(/-|:|\.\d\d\d/g, '')
  const start = new Date('2026-12-26T16:00:00')
  const end = new Date('2026-12-26T18:00:00')
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    'Downtown Winter Market — Youth Vendor'
  )}&dates=${formatGCal(start)}/${formatGCal(end)}&location=${encodeURIComponent(
    'The Streatery, 106 SW 1st Ave, Gainesville, FL 32601'
  )}`

  const gradeLabel = YOUTH_PRICING[application.gradeLevel].label

  return (
    <div style={{ fontFamily: 'Helvetica, Arial, sans-serif', backgroundColor: '#EFEADE', padding: '40px 20px' }}>
      <table width="100%" cellSpacing={0} cellPadding={0} style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#FFFFFF', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(52,27,28,0.08)' }}>
        <tr>
          <td style={{ backgroundColor: '#6A2630', padding: '36px 30px', textAlign: 'center' }}>
            <h1 style={{ color: '#EFEADE', fontSize: '28px', fontWeight: 'bold', margin: 0 }}>
              Bazaar47
            </h1>
            <p style={{ color: '#FFDBE1', fontSize: '13px', margin: '6px 0 0', letterSpacing: '2px', textTransform: 'uppercase' }}>
              Youth Vendor · Downtown Winter Market
            </p>
          </td>
        </tr>

        <tr>
          <td style={{ padding: '32px 30px' }}>
            <h2 style={{ color: '#341B1C', fontSize: '24px', margin: '0 0 8px' }}>
              You&apos;re confirmed, {application.businessName}! 🎉
            </h2>
            <p style={{ color: '#6A2630', fontSize: '15px', lineHeight: '1.6', margin: '0 0 24px' }}>
              Thank you for signing up as a Youth Vendor for the Downtown Winter Market on Saturday, December 26th. Your payment of ${application.totalPaid?.toFixed(2)} has been received and the booth is locked in.
            </p>

            <div style={{ backgroundColor: '#FFFCF8', border: '2px solid #CCD145', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              <h3 style={{ color: '#295211', fontSize: '16px', margin: '0 0 12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Youth Vendor Details
              </h3>
              <table width="100%" cellSpacing={0} cellPadding={6} style={{ fontSize: '15px', color: '#341B1C' }}>
                <tr>
                  <td style={{ color: '#6A2630' }}>Young Maker</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{application.youthName}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Grade Level</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{gradeLabel} ({application.grade})</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Date</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>Saturday, December 26th</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Setup Time</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{YOUTH_SETUP_TIME}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Market Hours</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{YOUTH_HOURS}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Total Paid</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>${application.totalPaid?.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            <div style={{ backgroundColor: '#CCD145', borderRadius: '12px', padding: '16px', marginBottom: '24px', textAlign: 'center' }}>
              <p style={{ color: '#202912', fontWeight: 'bold', fontSize: '14px', margin: 0 }}>
                Parent / Caregiver must stay with the youth vendor for the entire market (4:00 PM – 6:00 PM).
              </p>
            </div>

            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <a href={gcalUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', backgroundColor: '#341B1C', color: '#EFEADE', padding: '14px 28px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px' }}>
                + Add to Google Calendar
              </a>
            </div>

            <p style={{ color: '#6A2630', fontSize: '14px', textAlign: 'center', marginTop: '28px' }}>
              Questions? Contact us at <a href="mailto:info@bazaar47.com" style={{ color: '#295211', fontWeight: 'bold' }}>info@bazaar47.com</a>.
            </p>
          </td>
        </tr>

        <tr>
          <td style={{ backgroundColor: '#FFFCF8', padding: '20px', textAlign: 'center', borderTop: '1px solid #EFEADE' }}>
            <p style={{ color: '#D5C9B1', fontSize: '12px', margin: 0 }}>
              © 2026 Bazaar47 · 60 SW 2nd Street, Gainesville, FL
            </p>
          </td>
        </tr>
      </table>
    </div>
  )
}