// app/api/admin/youth-market/route.ts
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin/auth'
import { getAllYouthApplications } from '@/lib/storage/youth-market'
import { YOUTH_MAX_BOOTHS } from '@/data/youth-market'

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const applications = await getAllYouthApplications()
    const sorted = [...applications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    const paidCount = sorted.filter((a) => a.paymentStatus === 'paid').length

    return NextResponse.json({
      applications: sorted,
      count: sorted.length,
      spotsTaken: paidCount,
      spotsTotal: YOUTH_MAX_BOOTHS,
      spotsRemaining: Math.max(0, YOUTH_MAX_BOOTHS - paidCount),
    })
  } catch (error) {
    console.error('Admin youth market GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 })
  }
}