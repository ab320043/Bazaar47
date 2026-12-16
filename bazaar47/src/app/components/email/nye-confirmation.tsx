// app/components/email/nye-confirmation.tsx
import * as React from 'react'
import type { NyeTicketOrder } from '@/types/nye-party'
import { NYE_CONFIG } from '@/data/nye-party'

export function NyeConfirmation({ order }: { order: NyeTicketOrder }) {
  const formatGCal = (date: Date) => date.toISOString().replace(/-|:|\.\d\d\d/g, '')
  const start = new Date('2026-12-31T20:00:00')
  const end = new Date('2027-01-01T01:00:00')
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    NYE_CONFIG.title
  )}&dates=${formatGCal(start)}/${formatGCal(end)}&details=${encodeURIComponent(
    'Dress Code: NOWHERE 2 WEAR IT!! Ball drop at midnight with Ananda.'
  )}&location=${encodeURIComponent(
    `${NYE_CONFIG.venueName}, ${NYE_CONFIG.address}`
  )}`

  return (
    <div style={{ fontFamily: 'Helvetica, Arial, sans-serif', backgroundColor: '#341B1C', padding: '40px 20px', margin: 0 }}>
      <table width="100%" cellSpacing={0} cellPadding={0} style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#EFEADE', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
        
        {/* Neon Header */}
        <tr>
          <td style={{ backgroundColor: '#202912', padding: '36px 30px', textAlign: 'center' }}>
            <p style={{ color: '#CCD145', fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 'bold', margin: '0 0 8px' }}>
              Bazaar47 Presents
            </p>
            <h1 style={{ color: '#FFB0BC', fontSize: '34px', fontWeight: '900', margin: 0, lineHeight: '1.1' }}>
              NEW YEAR&apos;S EVE PARTY!
            </h1>
            <p style={{ color: '#CCD145', fontSize: '20px', fontWeight: 'bold', margin: '10px 0 0' }}>
              2027
            </p>
          </td>
        </tr>

        {/* Body */}
        <tr>
          <td style={{ padding: '32px 30px' }}>
            <h2 style={{ color: '#341B1C', fontSize: '24px', margin: '0 0 8px', fontWeight: 'bold' }}>
              You&apos;re in, {order.fullName.split(' ')[0]}! 🎉
            </h2>
            <p style={{ color: '#6A2630', fontSize: '15px', lineHeight: '1.6', margin: '0 0 24px' }}>
              Your ticket{order.quantity > 1 ? 's are' : ' is'} confirmed for the Bazaar47 New Year&apos;s Eve Party. Get ready to wear something you&apos;d never wear anywhere else.
            </p>

            {/* Ticket Box */}
            <div style={{ backgroundColor: '#FFFFFF', border: '2px dashed #96161A', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
              <table width="100%" cellSpacing={0} cellPadding={6} style={{ fontSize: '15px', color: '#341B1C' }}>
                <tr>
                  <td style={{ color: '#6A2630' }}>Order #</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', fontFamily: 'monospace' }}>{order.orderNumber}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Date &amp; Time</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>Dec 31 – Jan 1 · 8 PM – 1 AM</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Location</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{NYE_CONFIG.address}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Admits</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#96161A' }}>{order.quantity} {order.quantity === 1 ? 'Guest' : 'Guests'}</td>
                </tr>
                <tr>
                  <td style={{ color: '#6A2630' }}>Total Paid</td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>${order.totalPaid.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            {/* Dress Code + Ball Drop */}
            <div style={{ backgroundColor: '#CCD145', borderRadius: '12px', padding: '18px', marginBottom: '20px', textAlign: 'center' }}>
              <p style={{ color: '#202912', fontWeight: '900', fontSize: '14px', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Dress Code: Nowhere 2 Wear It!!
              </p>
              <p style={{ color: '#202912', fontSize: '13px', margin: 0 }}>
                Wear something you never have an excuse to wear anywhere else.
              </p>
            </div>

            <div style={{ backgroundColor: '#FFB0BC', borderRadius: '12px', padding: '18px', marginBottom: '28px', textAlign: 'center' }}>
              <p style={{ color: '#341B1C', fontWeight: '900', fontSize: '14px', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Ball Drop @ Midnight
              </p>
              <p style={{ color: '#341B1C', fontSize: '13px', margin: 0 }}>
                With Ananda, our local aerialist, who will be the ball!
              </p>
            </div>

            {order.songRequest && (
              <div style={{ backgroundColor: '#F5F0E8', borderRadius: '10px', padding: '14px 16px', marginBottom: '24px' }}>
                <p style={{ color: '#6A2630', fontSize: '12px', textTransform: 'uppercase', fontWeight: 'bold', margin: '0 0 4px' }}>
                  Your DJ Song Request
                </p>
                <p style={{ color: '#341B1C', fontSize: '14px', fontStyle: 'italic', margin: 0 }}>
                  &ldquo;{order.songRequest}&rdquo;
                </p>
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <a href={gcalUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', backgroundColor: '#341B1C', color: '#EFEADE', padding: '14px 28px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px' }}>
                + Add to Google Calendar
              </a>
            </div>

            <p style={{ color: '#6A2630', fontSize: '13px', textAlign: 'center', marginTop: '28px', lineHeight: '1.5' }}>
              Questions? Contact us at <a href="mailto:info@bazaar47.com" style={{ color: '#295211', fontWeight: 'bold' }}>info@bazaar47.com</a>
            </p>
          </td>
        </tr>

        {/* Footer */}
        <tr>
          <td style={{ backgroundColor: '#EFEADE', padding: '16px', textAlign: 'center', borderTop: '1px solid #D5C9B1' }}>
            <p style={{ color: '#6A2630', fontSize: '12px', margin: 0 }}>
              © 2027 Bazaar47 · 60 SW 2nd St, Gainesville, FL
            </p>
          </td>
        </tr>
      </table>
    </div>
  )
}