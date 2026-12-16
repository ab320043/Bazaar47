// app/admin/nye-party/page.tsx
'use client'

import { useState, useEffect, useCallback, useMemo, Fragment } from 'react'
import {
  Calendar, Loader2, AlertCircle, RefreshCw, Download,
  Undo2, Users, Trash2, AlertTriangle, ChevronDown, ChevronUp,
  CheckCircle2, Music, DollarSign
} from 'lucide-react'
import type { NyeTicketOrder } from '@/types/nye-party'

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function AdminNyePartyPage() {
  const [orders, setOrders] = useState<NyeTicketOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refunding, setRefunding] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<NyeTicketOrder | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'refunded'>('all')

  const fetchAll = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setError(null)
    try {
      const res = await fetch('/api/admin/nye-party')
      if (!res.ok) {
        if (!opts?.silent) setError('Failed to load NYE orders')
        return
      }
      const data = await res.json()
      setOrders(data.orders || [])
    } catch (err) {
      console.error('Admin NYE fetch error:', err)
      if (!opts?.silent) setError('Network error')
    } finally {
      if (!opts?.silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => void fetchAll(), 0)
    return () => window.clearTimeout(t)
  }, [fetchAll])

  const handleManualApprove = async (order: NyeTicketOrder) => {
    if (!confirm(`Mark ${order.fullName}'s order as PAID?`)) return
    setApprovingId(order.id)
    try {
      const res = await fetch(`/api/admin/nye-party/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'paid' }),
      })
      if (!res.ok) return alert('Failed to update status')
      await fetchAll({ silent: true })
    } catch { alert('Network error') } finally { setApprovingId(null) }
  }

  const handleRefund = async (order: NyeTicketOrder) => {
    if (!confirm(`Refund $${order.totalPaid.toFixed(2)} to ${order.fullName}?`)) return
    setRefunding(order.id)
    try {
      const res = await fetch('/api/admin/nye-party/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id }),
      })
      const body = await res.json()
      if (!res.ok) return alert(body.error || 'Refund failed')
      await fetchAll({ silent: true })
    } catch { alert('Network error') } finally { setRefunding(null) }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/nye-party/${id}`, { method: 'DELETE' })
      if (!res.ok) return alert('Failed to delete order')
      setDeleteConfirmOrder(null)
      await fetchAll({ silent: true })
    } catch { alert('Network error while deleting') } finally { setDeletingId(null) }
  }

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders
    return orders.filter(o => o.paymentStatus === statusFilter)
  }, [orders, statusFilter])

  const handleExport = () => {
    if (filteredOrders.length === 0) return

    const headers = [
      'Status', 'Order #', 'Full Name', 'Email', 'Instagram',
      'City', 'Quantity', 'Total Paid', 'Song Request', 'Created At'
    ]

    const rows = filteredOrders.map(o => [
      o.paymentStatus.toUpperCase(),
      o.orderNumber,
      o.fullName,
      o.email,
      o.instagram,
      o.city,
      o.quantity,
      o.totalPaid.toFixed(2),
      (o.songRequest || '').replace(/\n/g, ' '),
      formatDateTime(o.createdAt),
    ])

    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nye-party-orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-plaster"><Loader2 className="w-8 h-8 animate-spin text-rosewood/40" /></div>
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-plaster p-4">
        <AlertCircle className="w-12 h-12 text-poppy/40 mb-3" />
        <div className="text-rosewood/60 font-host-grotesk">{error}</div>
        <button onClick={() => fetchAll()} className="mt-6 bg-rosewood text-plaster px-6 py-2 rounded-xl font-host-grotesk font-semibold">Retry</button>
      </div>
    )
  }

  const paidOrders = orders.filter(o => o.paymentStatus === 'paid')
  const totalTicketsSold = paidOrders.reduce((s, o) => s + o.quantity, 0)
  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalPaid, 0)

  return (
    <div className="min-h-screen bg-plaster p-4 md:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-host-grotesk font-bold text-3xl text-rosewood flex items-center gap-2">
              <Calendar className="w-8 h-8 text-rosewood/60" />
              Bazaar47 NYE Party 2027
            </h1>
            <p className="font-host-grotesk text-rosewood/50 text-sm mt-1">
              {orders.length} orders · {totalTicketsSold} tickets sold · ${totalRevenue.toFixed(2)} revenue
            </p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex bg-white rounded-xl p-1 border border-rosewood/10 shadow-sm">
              {(['all', 'paid', 'pending', 'refunded'] as const).map(key => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  className={`px-3 py-1.5 rounded-lg font-host-grotesk font-semibold text-xs capitalize transition-all ${
                    statusFilter === key
                      ? 'bg-rosewood text-plaster'
                      : 'text-rosewood/60 hover:text-rosewood'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <button onClick={() => fetchAll()} className="bg-white text-rosewood/60 px-4 py-2 rounded-xl font-host-grotesk font-semibold text-sm flex items-center gap-2 shadow-sm hover:bg-white/80 transition-colors">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button onClick={handleExport} disabled={filteredOrders.length === 0} className="bg-chartreuse text-grove px-4 py-2 rounded-xl font-host-grotesk font-semibold text-sm flex items-center gap-2 shadow-sm disabled:opacity-40 hover:bg-chartreuse/90 transition-colors">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-rosewood/40" />
              <p className="font-host-grotesk text-xs uppercase tracking-wider text-rosewood/40">Revenue</p>
            </div>
            <p className="font-host-grotesk font-bold text-2xl text-rosewood">${totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-rosewood/40" />
              <p className="font-host-grotesk text-xs uppercase tracking-wider text-rosewood/40">Tickets Sold</p>
            </div>
            <p className="font-host-grotesk font-bold text-2xl text-rosewood">{totalTicketsSold}</p>
          </div>
          <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-1">
              <Music className="w-4 h-4 text-rosewood/40" />
              <p className="font-host-grotesk text-xs uppercase tracking-wider text-rosewood/40">Song Requests</p>
            </div>
            <p className="font-host-grotesk font-bold text-2xl text-rosewood">
              {orders.filter(o => o.songRequest?.trim()).length}
            </p>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-plaster/40">
                <tr>
                  <th className="w-10 px-4 py-3"></th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Buyer</th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Order #</th>
                  <th className="text-center px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Qty</th>
                  <th className="text-right px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Paid</th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Status</th>
                  <th className="text-right px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => {
                  const isExpanded = expandedId === order.id
                  return (
                    <Fragment key={order.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : order.id)}
                        className={`border-t border-rosewood/5 hover:bg-plaster/20 cursor-pointer transition-colors ${isExpanded ? 'bg-plaster/10' : ''}`}
                      >
                        <td className="px-4 py-3 text-center text-rosewood/40">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-host-grotesk font-semibold text-rosewood text-sm">{order.fullName}</p>
                          <p className="font-host-grotesk text-xs text-rosewood/50">{order.email}</p>
                        </td>
                        <td className="px-4 py-3 align-top font-mono text-xs text-rosewood/70">
                          {order.orderNumber}
                        </td>
                        <td className="px-4 py-3 align-top text-center font-host-grotesk font-bold text-rosewood text-sm">
                          {order.quantity}
                        </td>
                        <td className="px-4 py-3 align-top text-right font-host-grotesk text-sm font-semibold text-rosewood">
                          ${order.totalPaid.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            order.paymentStatus === 'paid'
                              ? 'bg-chartreuse/20 text-cypress'
                              : order.paymentStatus === 'refunded'
                              ? 'bg-poppy/10 text-poppy'
                              : order.paymentStatus === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rosewood/10 text-rosewood/50'
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top text-right">
                          <div className="flex items-center justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                            {order.paymentStatus === 'pending' && (
                              <button onClick={() => handleManualApprove(order)} disabled={approvingId === order.id} className="text-xs font-host-grotesk text-chartreuse hover:text-cypress font-bold transition-colors flex items-center gap-1 disabled:opacity-50">
                                {approvingId === order.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />} Force Paid
                              </button>
                            )}
                            {order.paymentStatus === 'paid' && (
                              <button onClick={() => handleRefund(order)} disabled={refunding === order.id} className="text-xs font-host-grotesk text-rosewood/50 hover:text-poppy transition-colors flex items-center gap-1 disabled:opacity-50">
                                {refunding === order.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Undo2 className="w-3 h-3" />} Refund
                              </button>
                            )}
                            <button onClick={() => setDeleteConfirmOrder(order)} className="text-xs font-host-grotesk text-rosewood/50 hover:text-poppy transition-colors flex items-center gap-1">
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-plaster/20 border-b border-rosewood/5">
                          <td colSpan={7} className="px-8 py-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
                              <div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Buyer Info</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Name:</strong> {order.fullName}</p>
                                  <p><strong>Email:</strong> <a href={`mailto:${order.email}`} className="text-cypress hover:underline">{order.email}</a></p>
                                  <p><strong>Instagram:</strong> {order.instagram}</p>
                                  <p><strong>City:</strong> {order.city}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Order &amp; DJ Request</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Order #:</strong> {order.orderNumber}</p>
                                  <p><strong>Tickets:</strong> {order.quantity} × ${order.unitPrice} = ${order.totalPaid.toFixed(2)}</p>
                                  <p><strong>Submitted:</strong> {formatDateTime(order.createdAt)}</p>
                                  <div className="bg-white rounded-xl p-3 border border-rosewood/10 mt-2">
                                    <p className="text-xs uppercase tracking-wider text-rosewood/40 font-bold mb-1 flex items-center gap-1">
                                      <Music className="w-3 h-3" /> DJ Song Request
                                    </p>
                                    <p className="text-rosewood italic">
                                      {order.songRequest?.trim() ? `"${order.songRequest}"` : 'No request'}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 font-host-grotesk text-rosewood/40">
                      No NYE orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteConfirmOrder && (
        <div className="fixed inset-0 z-50 bg-rosewood/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-poppy/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-poppy" />
                </div>
                <div>
                  <h3 className="font-host-grotesk font-bold text-xl text-rosewood">Delete Order?</h3>
                  <p className="font-host-grotesk text-sm text-rosewood/60 mt-2">
                    Remove <strong>{deleteConfirmOrder.fullName}</strong>&apos;s NYE order?
                  </p>
                  {deleteConfirmOrder.paymentStatus === 'paid' && (
                    <div className="bg-poppy/5 border border-poppy/20 rounded-xl p-3 mt-4">
                      <p className="text-poppy text-xs font-host-grotesk font-semibold">
                        ⚠️ This order is paid. Issue a refund in Stripe first if needed.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-plaster/30 p-4 border-t border-rosewood/5 flex gap-3">
              <button onClick={() => handleDelete(deleteConfirmOrder.id)} disabled={deletingId === deleteConfirmOrder.id} className="flex-1 bg-poppy hover:bg-poppy/90 text-plaster font-host-grotesk font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {deletingId === deleteConfirmOrder.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
              </button>
              <button onClick={() => setDeleteConfirmOrder(null)} disabled={deletingId === deleteConfirmOrder.id} className="flex-1 bg-white hover:bg-plaster/50 text-rosewood border border-rosewood/10 font-host-grotesk font-bold py-2.5 rounded-xl transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}