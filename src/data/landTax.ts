import { AustralianState } from '../types'
import { DEFAULT_LAND_VALUE_RATIO } from './constants'

interface LandTaxBracket {
  min: number
  max: number
  baseAmount: number
  rate: number
}

// Land tax rates by state (annual, on land value)
const LAND_TAX_BRACKETS: Record<AustralianState, LandTaxBracket[]> = {
  [AustralianState.NSW]: [
    { min: 0, max: 1075000, baseAmount: 0, rate: 0 },
    { min: 1075000, max: 6680000, baseAmount: 100, rate: 0.016 },
    { min: 6680000, max: Infinity, baseAmount: 89780, rate: 0.02 },
  ],
  [AustralianState.VIC]: [
    // Includes COVID/temporary surcharge
    { min: 0, max: 50000, baseAmount: 0, rate: 0 },
    { min: 50000, max: 100000, baseAmount: 975, rate: 0.002 },
    { min: 100000, max: 300000, baseAmount: 1075, rate: 0.005 },
    { min: 300000, max: 600000, baseAmount: 2075, rate: 0.008 },
    { min: 600000, max: 1000000, baseAmount: 4475, rate: 0.013 },
    { min: 1000000, max: 1800000, baseAmount: 9675, rate: 0.016 },
    { min: 1800000, max: 3000000, baseAmount: 22475, rate: 0.02 },
    { min: 3000000, max: Infinity, baseAmount: 46475, rate: 0.0225 },
  ],
  [AustralianState.QLD]: [
    // Individual rates
    { min: 0, max: 600000, baseAmount: 0, rate: 0 },
    { min: 600000, max: 1000000, baseAmount: 500, rate: 0.01 },
    { min: 1000000, max: 3000000, baseAmount: 4500, rate: 0.0165 },
    { min: 3000000, max: 5000000, baseAmount: 37500, rate: 0.0225 },
    { min: 5000000, max: 10000000, baseAmount: 82500, rate: 0.0275 },
    { min: 10000000, max: Infinity, baseAmount: 220000, rate: 0.0275 },
  ],
  [AustralianState.SA]: [
    { min: 0, max: 755000, baseAmount: 0, rate: 0 },
    { min: 755000, max: 1350000, baseAmount: 0, rate: 0.005 },
    { min: 1350000, max: Infinity, baseAmount: 2975, rate: 0.024 },
  ],
  [AustralianState.WA]: [
    { min: 0, max: 300000, baseAmount: 0, rate: 0 },
    { min: 300000, max: 420000, baseAmount: 0, rate: 0.0025 },
    { min: 420000, max: 1000000, baseAmount: 300, rate: 0.009 },
    { min: 1000000, max: 1800000, baseAmount: 5520, rate: 0.014 },
    { min: 1800000, max: 5000000, baseAmount: 16720, rate: 0.018 },
    { min: 5000000, max: 11000000, baseAmount: 74320, rate: 0.02 },
    { min: 11000000, max: Infinity, baseAmount: 194320, rate: 0.0215 },
  ],
  [AustralianState.TAS]: [
    { min: 0, max: 50000, baseAmount: 0, rate: 0 },
    { min: 50000, max: 400000, baseAmount: 0, rate: 0.0055 },
    { min: 400000, max: Infinity, baseAmount: 1925, rate: 0.015 },
  ],
  [AustralianState.NT]: [
    // No land tax in NT
  ],
  [AustralianState.ACT]: [
    // ACT uses Average Unimproved Value system - simplified
    { min: 0, max: 150000, baseAmount: 0, rate: 0.0054 },
    { min: 150000, max: 275000, baseAmount: 810, rate: 0.0064 },
    { min: 275000, max: 500000, baseAmount: 1610, rate: 0.0099 },
    { min: 500000, max: Infinity, baseAmount: 3838, rate: 0.0139 },
  ],
}

export function calculateLandTax(
  landValue: number,
  state: AustralianState
): number {
  if (landValue <= 0) return 0

  // No land tax in NT
  if (state === AustralianState.NT) return 0

  const brackets = LAND_TAX_BRACKETS[state]
  if (brackets.length === 0) return 0

  for (const bracket of brackets) {
    if (landValue <= bracket.max) {
      const taxableAmount = landValue - bracket.min
      return Math.round(bracket.baseAmount + taxableAmount * bracket.rate)
    }
  }

  const lastBracket = brackets[brackets.length - 1]
  const taxableAmount = landValue - lastBracket.min
  return Math.round(lastBracket.baseAmount + taxableAmount * lastBracket.rate)
}

export function estimateLandValue(
  purchasePrice: number,
  customLandValue: number | null
): number {
  if (customLandValue !== null && customLandValue > 0) return customLandValue
  return Math.round(purchasePrice * DEFAULT_LAND_VALUE_RATIO)
}
