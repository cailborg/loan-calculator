import { AustralianState } from '../types'

// Stamp duty rates on LMI premiums vary by state.
// QLD, SA, ACT, NT do not charge stamp duty on LMI.
const LMI_STAMP_DUTY_RATES: Record<AustralianState, number> = {
  [AustralianState.NSW]: 0.09,
  [AustralianState.VIC]: 0.10,
  [AustralianState.QLD]: 0,
  [AustralianState.SA]: 0,
  [AustralianState.WA]: 0.10,
  [AustralianState.TAS]: 0.10,
  [AustralianState.NT]: 0,
  [AustralianState.ACT]: 0,
}

interface LmiBand {
  lvrMin: number
  lvrMax: number
  // Premium as percentage of loan amount, by loan size
  rates: { loanMax: number; premiumPercent: number }[]
}

// Approximate LMI premiums (percentage of loan amount)
// Based on typical Helia/QBE rates for investment properties
const LMI_BANDS: LmiBand[] = [
  {
    lvrMin: 0.80,
    lvrMax: 0.85,
    rates: [
      { loanMax: 300000, premiumPercent: 0.58 },
      { loanMax: 500000, premiumPercent: 0.73 },
      { loanMax: 750000, premiumPercent: 0.94 },
      { loanMax: 1000000, premiumPercent: 1.17 },
      { loanMax: Infinity, premiumPercent: 1.40 },
    ],
  },
  {
    lvrMin: 0.85,
    lvrMax: 0.90,
    rates: [
      { loanMax: 300000, premiumPercent: 1.50 },
      { loanMax: 500000, premiumPercent: 1.80 },
      { loanMax: 750000, premiumPercent: 2.20 },
      { loanMax: 1000000, premiumPercent: 2.50 },
      { loanMax: Infinity, premiumPercent: 2.80 },
    ],
  },
  {
    lvrMin: 0.90,
    lvrMax: 0.95,
    rates: [
      { loanMax: 300000, premiumPercent: 3.00 },
      { loanMax: 500000, premiumPercent: 3.30 },
      { loanMax: 750000, premiumPercent: 3.70 },
      { loanMax: 1000000, premiumPercent: 4.10 },
      { loanMax: Infinity, premiumPercent: 4.50 },
    ],
  },
]

export function calculateLmi(
  loanAmount: number,
  propertyValue: number,
  state: AustralianState = AustralianState.NSW
): number {
  if (propertyValue <= 0 || loanAmount <= 0) return 0

  const lvr = loanAmount / propertyValue

  // No LMI if LVR is 80% or below
  if (lvr <= 0.80) return 0

  // Find the matching LVR band
  const band = LMI_BANDS.find((b) => lvr > b.lvrMin && lvr <= b.lvrMax)
  if (!band) return 0 // LVR > 95% typically not available for investment

  // Find the rate based on loan size
  const rateEntry = band.rates.find((r) => loanAmount <= r.loanMax)
  if (!rateEntry) return 0

  // LMI premium + state-specific stamp duty on LMI
  const premium = Math.round(loanAmount * (rateEntry.premiumPercent / 100))
  const stampDutyRate = LMI_STAMP_DUTY_RATES[state] ?? 0
  const stampDutyOnLmi = Math.round(premium * stampDutyRate)

  return premium + stampDutyOnLmi
}

export function calculateLvr(
  loanAmount: number,
  propertyValue: number
): number {
  if (propertyValue <= 0) return 0
  return loanAmount / propertyValue
}
