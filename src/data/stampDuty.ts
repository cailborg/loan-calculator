import { AustralianState } from '../types'

interface StampDutyBracket {
  min: number
  max: number
  baseAmount: number
  rate: number
}

// Investment property rates (no first-home-buyer concessions)
const STAMP_DUTY_BRACKETS: Record<AustralianState, StampDutyBracket[]> = {
  [AustralianState.NSW]: [
    { min: 0, max: 16000, baseAmount: 0, rate: 0.0125 },
    { min: 16000, max: 35000, baseAmount: 200, rate: 0.015 },
    { min: 35000, max: 93000, baseAmount: 485, rate: 0.0175 },
    { min: 93000, max: 351000, baseAmount: 1500, rate: 0.035 },
    { min: 351000, max: 1168000, baseAmount: 10530, rate: 0.045 },
    { min: 1168000, max: Infinity, baseAmount: 47295, rate: 0.07 },
  ],
  [AustralianState.VIC]: [
    { min: 0, max: 25000, baseAmount: 0, rate: 0.014 },
    { min: 25000, max: 130000, baseAmount: 350, rate: 0.024 },
    { min: 130000, max: 960000, baseAmount: 2870, rate: 0.06 },
    { min: 960000, max: 2000000, baseAmount: 52670, rate: 0.055 },
    { min: 2000000, max: Infinity, baseAmount: 109870, rate: 0.065 },
  ],
  [AustralianState.QLD]: [
    { min: 0, max: 5000, baseAmount: 0, rate: 0.0 },
    { min: 5000, max: 75000, baseAmount: 0, rate: 0.015 },
    { min: 75000, max: 540000, baseAmount: 1050, rate: 0.035 },
    { min: 540000, max: 1000000, baseAmount: 17325, rate: 0.045 },
    { min: 1000000, max: Infinity, baseAmount: 38025, rate: 0.0575 },
  ],
  [AustralianState.SA]: [
    { min: 0, max: 12000, baseAmount: 0, rate: 0.01 },
    { min: 12000, max: 30000, baseAmount: 120, rate: 0.02 },
    { min: 30000, max: 50000, baseAmount: 480, rate: 0.03 },
    { min: 50000, max: 100000, baseAmount: 1080, rate: 0.035 },
    { min: 100000, max: 200000, baseAmount: 2830, rate: 0.04 },
    { min: 200000, max: 250000, baseAmount: 6830, rate: 0.0425 },
    { min: 250000, max: 300000, baseAmount: 8955, rate: 0.0475 },
    { min: 300000, max: 500000, baseAmount: 11330, rate: 0.05 },
    { min: 500000, max: Infinity, baseAmount: 21330, rate: 0.055 },
  ],
  [AustralianState.WA]: [
    { min: 0, max: 120000, baseAmount: 0, rate: 0.019 },
    { min: 120000, max: 150000, baseAmount: 2280, rate: 0.0285 },
    { min: 150000, max: 360000, baseAmount: 3135, rate: 0.038 },
    { min: 360000, max: 725000, baseAmount: 11115, rate: 0.0515 },
    { min: 725000, max: Infinity, baseAmount: 29915, rate: 0.0515 },
  ],
  [AustralianState.TAS]: [
    { min: 0, max: 3000, baseAmount: 50, rate: 0.0 },
    { min: 3000, max: 25000, baseAmount: 50, rate: 0.0175 },
    { min: 25000, max: 75000, baseAmount: 435, rate: 0.0225 },
    { min: 75000, max: 200000, baseAmount: 1560, rate: 0.035 },
    { min: 200000, max: 375000, baseAmount: 5935, rate: 0.04 },
    { min: 375000, max: 725000, baseAmount: 12935, rate: 0.0425 },
    { min: 725000, max: Infinity, baseAmount: 27810, rate: 0.045 },
  ],
  [AustralianState.NT]: [
    // NT uses a formula-based calculation, approximated with brackets
    // Formula: D = (0.06571441 * V + 15) * V / 1000, capped at 5.45% of value for high values
    { min: 0, max: 525000, baseAmount: 0, rate: 0 }, // handled by formula
    { min: 525000, max: Infinity, baseAmount: 0, rate: 0.0545 },
  ],
  [AustralianState.ACT]: [
    { min: 0, max: 260000, baseAmount: 0, rate: 0.006 },
    { min: 260000, max: 300000, baseAmount: 1560, rate: 0.0227 },
    { min: 300000, max: 500000, baseAmount: 2468, rate: 0.0324 },
    { min: 500000, max: 750000, baseAmount: 8948, rate: 0.0414 },
    { min: 750000, max: 1000000, baseAmount: 19298, rate: 0.0503 },
    { min: 1000000, max: 1455000, baseAmount: 31873, rate: 0.0558 },
    { min: 1455000, max: Infinity, baseAmount: 0, rate: 0.0517 }, // flat on full value
  ],
}

function calculateNTStampDuty(value: number): number {
  if (value <= 0) return 0
  // NT formula: D = (0.06571441 * V + 15) * V where V is value in thousands, D is in dollars.
  // The 5.45% flat rate applies once the formula exceeds 5.45% — crossover is at ~$601,000.
  if (value >= 601000) {
    return Math.round(value * 0.0545)
  }
  const V = value / 1000
  return Math.round((0.06571441 * V + 15) * V)
}

export function calculateStampDuty(
  purchasePrice: number,
  state: AustralianState
): number {
  if (purchasePrice <= 0) return 0

  // NT uses a special formula (already rounds internally)
  if (state === AustralianState.NT) {
    return calculateNTStampDuty(purchasePrice)
  }

  // ACT over $1,455,000 uses flat rate on full value
  if (state === AustralianState.ACT && purchasePrice >= 1455000) {
    return Math.round(purchasePrice * 0.0517)
  }

  const brackets = STAMP_DUTY_BRACKETS[state]

  for (const bracket of brackets) {
    if (purchasePrice <= bracket.max) {
      const taxableAmount = purchasePrice - bracket.min
      return Math.round(bracket.baseAmount + taxableAmount * bracket.rate)
    }
  }

  // Fallback to last bracket
  const lastBracket = brackets[brackets.length - 1]
  const taxableAmount = purchasePrice - lastBracket.min
  return Math.round(lastBracket.baseAmount + taxableAmount * lastBracket.rate)
}
