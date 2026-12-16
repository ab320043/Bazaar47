// types/youth-market.ts

export type YouthGradeLevel = 'elementary' | 'middle' | 'high'

export type YouthPaymentStatus = 'pending' | 'paid' | 'refunded' | 'expired'

export interface YouthMarketApplication {
  id: string
  fullName: string
  preferredName?: string
  pronouns?: string
  age: number
  grade: string
  gradeLevel: YouthGradeLevel
  businessName: string
  phone: string
  email: string
  instagram: string
  city: string
  products: string
  pricePoints: string
  portfolioLink?: string
  parentGuardianName?: string
  parentGuardianPhone?: string
  needsElectricity: boolean
  needsExtensionCord: boolean
  consentHighlight: string
  consentMedia: string
  liabilityAgreement: boolean
  paymentStatus: YouthPaymentStatus
  stripePaymentIntentId?: string
  totalPaid?: number
  holdExpiresAt?: string
  createdAt: string
  updatedAt: string
}

export interface YouthMarketPayload {
  fullName: string
  preferredName?: string
  pronouns?: string
  age: number
  grade: string
  gradeLevel: YouthGradeLevel
  businessName: string
  phone: string
  email: string
  instagram: string
  city: string
  products: string
  pricePoints: string
  portfolioLink?: string
  parentGuardianName?: string
  parentGuardianPhone?: string
  needsElectricity: boolean
  needsExtensionCord: boolean
  consentHighlight: string
  consentMedia: string
  liabilityAgreement: boolean
}