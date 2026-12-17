// types/youth-market.ts

export type YouthGradeLevel = 'elementary' | 'middle' | 'high'

export type YouthPaymentStatus = 'pending' | 'paid' | 'refunded' | 'expired'

export interface YouthMarketApplication {
  id: string

  /** The young maker's name (required) */
  youthName: string
  preferredName?: string
  pronouns?: string
  age: number
  grade: string
  gradeLevel: YouthGradeLevel

  /** Optional — if blank, we use their first name */
  businessName?: string

  /** Instagram is optional for youth vendors */
  instagram?: string
  city: string
  products: string
  pricePoints: string
  portfolioLink?: string

  /** Primary contact — required */
  parentGuardianName: string
  parentGuardianEmail: string
  parentGuardianPhone: string

  /** Optional comfort / support question */
  comfortSupport?: string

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
  youthName: string
  preferredName?: string
  pronouns?: string
  age: number
  grade: string
  gradeLevel: YouthGradeLevel
  businessName?: string
  instagram?: string
  city: string
  products: string
  pricePoints: string
  portfolioLink?: string
  parentGuardianName: string
  parentGuardianEmail: string
  parentGuardianPhone: string
  comfortSupport?: string
  needsElectricity: boolean
  needsExtensionCord: boolean
  consentHighlight: string
  consentMedia: string
  liabilityAgreement: boolean
}