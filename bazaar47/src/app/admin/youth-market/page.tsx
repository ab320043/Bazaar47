// app/admin/youth-market/page.tsx
'use client'

import { useState, useEffect, useCallback, Fragment } from 'react'
import {
  GraduationCap, Loader2, AlertCircle, RefreshCw, Download,
  Undo2, Trash2, AlertTriangle, ChevronDown, ChevronUp, CheckCircle2, Users
} from 'lucide-react'
import type { YouthMarketApplication } from '@/types/youth-market'
import { YOUTH_PRICING, YOUTH_MAX_BOOTHS, YOUTH_HOURS } from '@/data/youth-market'

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

export default function AdminYouthMarketPage() {
  const [applications, setApplications] = useState<YouthMarketApplication[]>([])
  const [spotsTaken, setSpotsTaken] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refunding, setRefunding] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [deleteConfirmApp, setDeleteConfirmApp] = useState<YouthMarketApplication | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const fetchAll = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setError(null)
    try {
      const res = await fetch('/api/admin/youth-market')
      if (!res.ok) {
        if (!opts?.silent) setError('Failed to load youth market data')
        return
      }
      const data = await res.json()
      setApplications(data.applications || [])
      setSpotsTaken(data.spotsTaken || 0)
    } catch (err) {
      console.error('Admin youth market fetch error:', err)
      if (!opts?.silent) setError('Network error')
    } finally {
      if (!opts?.silent) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => void fetchAll(), 0)
    return () => window.clearTimeout(t)
  }, [fetchAll])

  const handleManualApprove = async (app: YouthMarketApplication) => {
    if (!confirm(`Mark ${app.youthName} as PAID?`)) return
    setApprovingId(app.id)
    try {
      const res = await fetch(`/api/admin/youth-market/${app.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'paid' }),
      })
      if (!res.ok) return alert('Failed to update status')
      await fetchAll({ silent: true })
    } catch { alert('Network error') } finally { setApprovingId(null) }
  }

  const handleRefund = async (app: YouthMarketApplication) => {
    if (!confirm(`Refund $${app.totalPaid?.toFixed(2)} to ${app.parentGuardianName}?`)) return
    setRefunding(app.id)
    try {
      const res = await fetch('/api/admin/youth-market/refund', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: app.id }),
      })
      const body = await res.json()
      if (!res.ok) return alert(body.error || 'Refund failed')
      await fetchAll({ silent: true })
    } catch { alert('Network error') } finally { setRefunding(null) }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/youth-market/${id}`, { method: 'DELETE' })
      if (!res.ok) return alert('Failed to delete application')
      setDeleteConfirmApp(null)
      await fetchAll({ silent: true })
    } catch { alert('Network error while deleting') } finally { setDeletingId(null) }
  }

  const handleExport = () => {
    if (applications.length === 0) return
    const headers = [
      'Status', 'Youth Name', 'Preferred', 'Age', 'Grade', 'Grade Level',
      'Business Name', 'Instagram', 'City', 'Products', 'Price Points',
      'Parent/Guardian Name', 'Parent Email', 'Parent Phone',
      'Comfort/Support', 'Needs', 'Consent Highlight', 'Consent Media',
      'Total Paid', 'Created'
    ]
    const rows = applications.map((a) => [
      a.paymentStatus.toUpperCase(),
      a.youthName,
      a.preferredName || '',
      a.age,
      a.grade,
      YOUTH_PRICING[a.gradeLevel].label,
      a.businessName || '',
      a.instagram || '',
      a.city,
      a.products.replace(/\n/g, ' '),
      a.pricePoints,
      a.parentGuardianName,
      a.parentGuardianEmail,
      a.parentGuardianPhone,
      (a.comfortSupport || '').replace(/\n/g, ' '),
      [
        a.needsElectricity && 'Electricity',
        a.needsExtensionCord && 'Extension Cord',
      ].filter(Boolean).join(', ') || 'None',
      a.consentHighlight,
      a.consentMedia,
      a.totalPaid?.toFixed(2) || '0.00',
      formatDateTime(a.createdAt),
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `youth-market-${new Date().toISOString().slice(0, 10)}.csv`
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

  const paidApps = applications.filter((a) => a.paymentStatus === 'paid')
  const totalRevenue = paidApps.reduce((s, a) => s + (a.totalPaid || 0), 0)
  const spotsRemaining = Math.max(0, YOUTH_MAX_BOOTHS - spotsTaken)

  return (
    <div className="min-h-screen bg-plaster p-4 md:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-host-grotesk font-bold text-3xl text-rosewood flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-rosewood/60" />
              Youth Vendor Sign-Ups — Dec 26
            </h1>
            <p className="font-host-grotesk text-rosewood/50 text-sm mt-1">
              {applications.length} applications · {paidApps.length} paid · ${totalRevenue.toFixed(2)} revenue · {YOUTH_HOURS}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => fetchAll()} className="bg-white text-rosewood/60 px-4 py-2 rounded-xl font-host-grotesk font-semibold text-sm flex items-center gap-2 shadow-sm">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button onClick={handleExport} disabled={applications.length === 0} className="bg-chartreuse text-grove px-4 py-2 rounded-xl font-host-grotesk font-semibold text-sm flex items-center gap-2 shadow-sm disabled:opacity-40">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* Spots Card */}
        <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm p-5 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-chartreuse/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-cypress" />
            </div>
            <div>
              <p className="font-host-grotesk text-xs uppercase tracking-wider text-rosewood/40">Youth Booths Remaining</p>
              <p className="font-host-grotesk font-bold text-2xl text-rosewood">
                {spotsRemaining} <span className="text-sm text-rosewood/40">/ {YOUTH_MAX_BOOTHS}</span>
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-host-grotesk text-xs uppercase tracking-wider text-rosewood/40">Pricing Tiers</p>
            <p className="font-host-grotesk text-sm font-semibold text-rosewood mt-1">
              Elementary $15 · Middle $20 · High $25
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-rosewood/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-plaster/40">
                <tr>
                  <th className="w-10 px-4 py-3"></th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Young Maker</th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Grade / Age</th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Parent / Caregiver</th>
                  <th className="text-right px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Paid</th>
                  <th className="text-left px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Status</th>
                  <th className="text-right px-4 py-3 font-host-grotesk font-semibold text-xs uppercase text-rosewood/50">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((a) => {
                  const isExpanded = expandedId === a.id
                  return (
                    <Fragment key={a.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : a.id)}
                        className={`border-t border-rosewood/5 hover:bg-plaster/20 cursor-pointer transition-colors ${isExpanded ? 'bg-plaster/10' : ''}`}
                      >
                        <td className="px-4 py-3 text-center text-rosewood/40">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-host-grotesk font-semibold text-rosewood text-sm">{a.youthName}</p>
                          <p className="font-host-grotesk text-xs text-rosewood/60">{a.businessName}</p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className="inline-block bg-hippie/30 text-rosewood text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {YOUTH_PRICING[a.gradeLevel].label}
                          </span>
                          <p className="font-host-grotesk text-xs text-rosewood/60 mt-1">
                            {a.grade} · Age {a.age}
                          </p>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <p className="font-host-grotesk font-semibold text-rosewood text-sm">{a.parentGuardianName}</p>
                          <p className="font-host-grotesk text-xs text-rosewood/60">{a.parentGuardianEmail}</p>
                          <p className="font-host-grotesk text-xs text-rosewood/50">{a.parentGuardianPhone}</p>
                        </td>
                        <td className="px-4 py-3 align-top text-right font-host-grotesk text-sm font-semibold text-rosewood">
                          ${a.totalPaid?.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${a.paymentStatus === 'paid' ? 'bg-chartreuse/20 text-cypress' : a.paymentStatus === 'refunded' ? 'bg-poppy/10 text-poppy' : a.paymentStatus === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rosewood/10 text-rosewood/50'}`}>
                            {a.paymentStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 align-top text-right">
                          <div className="flex items-center justify-end gap-3" onClick={(e) => e.stopPropagation()}>
                            {a.paymentStatus === 'pending' && (
                              <button onClick={() => handleManualApprove(a)} disabled={approvingId === a.id} className="text-xs font-host-grotesk text-chartreuse hover:text-cypress font-bold transition-colors flex items-center gap-1 disabled:opacity-50">
                                {approvingId === a.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />} Force Paid
                              </button>
                            )}
                            {a.paymentStatus === 'paid' && (
                              <button onClick={() => handleRefund(a)} disabled={refunding === a.id} className="text-xs font-host-grotesk text-rosewood/50 hover:text-poppy transition-colors flex items-center gap-1 disabled:opacity-50">
                                {refunding === a.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Undo2 className="w-3 h-3" />} Refund
                              </button>
                            )}
                            <button onClick={() => setDeleteConfirmApp(a)} className="text-xs font-host-grotesk text-rosewood/50 hover:text-poppy transition-colors flex items-center gap-1">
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
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Parent / Caregiver (Primary)</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Name:</strong> {a.parentGuardianName}</p>
                                  <p><strong>Email:</strong> <a href={`mailto:${a.parentGuardianEmail}`} className="text-cypress hover:underline">{a.parentGuardianEmail}</a></p>
                                  <p><strong>Phone:</strong> {a.parentGuardianPhone}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Youth Maker</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Name:</strong> {a.youthName} {a.preferredName ? `(${a.preferredName})` : ''}</p>
                                  <p><strong>Pronouns:</strong> {a.pronouns || '—'}</p>
                                  <p><strong>Business:</strong> {a.businessName || '—'}</p>
                                  <p><strong>Instagram:</strong> {a.instagram || '—'}</p>
                                  <p><strong>City:</strong> {a.city}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Booth & Products</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Products:</strong> {a.products}</p>
                                  <p><strong>Price Points:</strong> {a.pricePoints}</p>
                                  <p><strong>Needs:</strong> {[
                                    a.needsElectricity && 'Electricity',
                                    a.needsExtensionCord && 'Extension Cord',
                                  ].filter(Boolean).join(', ') || 'None'}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-3 uppercase tracking-wider">Comfort & Support</h4>
                                <div className="space-y-2 text-sm font-host-grotesk text-rosewood/80">
                                  <p>{a.comfortSupport || 'None provided'}</p>
                                </div>
                                <h4 className="font-host-grotesk font-bold text-sm text-rosewood mb-2 mt-4 uppercase tracking-wider">Consents</h4>
                                <div className="space-y-1 text-sm font-host-grotesk text-rosewood/80">
                                  <p><strong>Social Highlight:</strong> {a.consentHighlight}</p>
                                  <p><strong>Media Capture:</strong> {a.consentMedia}</p>
                                  <p><strong>Liability Agreed:</strong> {a.liabilityAgreement ? 'Yes' : 'No'}</p>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
                {applications.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 font-host-grotesk text-rosewood/40">
                      No youth vendor applications yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {deleteConfirmApp && (
        <div className="fixed inset-0 z-50 bg-rosewood/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-poppy/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-poppy" />
                </div>
                <div>
                  <h3 className="font-host-grotesk font-bold text-xl text-rosewood">Delete Application?</h3>
                  <p className="font-host-grotesk text-sm text-rosewood/60 mt-2">
                    Remove <strong>{deleteConfirmApp.youthName}</strong>? This frees their youth booth.
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-plaster/30 p-4 border-t border-rosewood/5 flex gap-3">
              <button onClick={() => handleDelete(deleteConfirmApp.id)} disabled={deletingId === deleteConfirmApp.id} className="flex-1 bg-poppy hover:bg-poppy/90 text-plaster font-host-grotesk font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {deletingId === deleteConfirmApp.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
              </button>
              <button onClick={() => setDeleteConfirmApp(null)} disabled={deletingId === deleteConfirmApp.id} className="flex-1 bg-white hover:bg-plaster/50 text-rosewood border border-rosewood/10 font-host-grotesk font-bold py-2.5 rounded-xl transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}