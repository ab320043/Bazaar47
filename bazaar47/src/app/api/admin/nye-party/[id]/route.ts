// app/api/admin/nye-party/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin/auth'
import { deleteNyeOrder, updateNyeOrder } from '@/lib/storage/nye-party'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const body = await request.json()
  if (body.paymentStatus !== 'paid') {
    return NextResponse.json({ error: 'Invalid status update' }, { status: 400 })
  }
  const updated = await updateNyeOrder(id, {
    paymentStatus: 'paid',
    holdExpiresAt: undefined,
  })
  if (!updated) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  return NextResponse.json({ success: true, order: updated })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const deleted = await deleteNyeOrder(id)
  if (!deleted) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  return NextResponse.json({ success: true })
}