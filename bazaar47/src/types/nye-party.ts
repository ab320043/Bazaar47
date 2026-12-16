// types/nye-party.ts

export type NyeTicketStatus = 'pending' | 'paid' | 'refunded' | 'expired'

export interface NyeTicketOrder {
  id: string
  fullName: string
  email: string
  instagram: string
  city: string
  songRequest?: string
  quantity: number
  unitPrice: number
  totalPaid: number
  paymentStatus: NyeTicketStatus
  stripePaymentIntentId?: string
  orderNumber: string
  holdExpiresAt?: string
  createdAt: string
  updatedAt: string
}

export interface NyeTicketPayload {
  fullName: string
  email: string
  instagram: string
  city: string
  songRequest?: string
  quantity: number
}