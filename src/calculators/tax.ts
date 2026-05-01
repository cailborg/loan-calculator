import {
  TAX_BRACKETS,
  MEDICARE_LEVY_RATE,
  HECS_REPAYMENT_RATES,
  PROPERTY_MANAGEMENT_RATE,
  INSURANCE_ANNUAL_ESTIMATE,
  COUNCIL_RATES_ANNUAL_ESTIMATE,
  MAINTENANCE_ANNUAL_PERCENT,
  WATER_RATES_ANNUAL_ESTIMATE,
  BUILDING_DEPRECIATION_RATE,
  DEFAULT_BUILDING_VALUE_RATIO,
} from '../data/constants'
import type { NegativeGearingResult } from '../types'

export function estimateAnnualTax(grossIncome: number): number {
  if (grossIncome <= 0) return 0

  let tax = 0
  for (const bracket of TAX_BRACKETS) {
    if (grossIncome <= bracket.min) break
    const taxableInBracket = Math.min(grossIncome, bracket.max) - bracket.min
    tax += taxableInBracket * bracket.rate
  }

  // Medicare levy
  tax += grossIncome * MEDICARE_LEVY_RATE

  return Math.round(tax)
}

export function getMarginalTaxRate(grossIncome: number): number {
  if (grossIncome <= 0) return 0

  for (let i = TAX_BRACKETS.length - 1; i >= 0; i--) {
    if (grossIncome > TAX_BRACKETS[i].min) {
      return TAX_BRACKETS[i].rate + MEDICARE_LEVY_RATE
    }
  }
  return 0
}

export function estimateHecsRepayment(
  grossIncome: number,
  hecsBalance: number
): number {
  if (hecsBalance <= 0 || grossIncome <= 0) return 0

  for (const band of HECS_REPAYMENT_RATES) {
    if (grossIncome <= band.threshold) {
      return Math.round((grossIncome * band.rate) / 12) // monthly
    }
  }

  // Above highest threshold
  return Math.round((grossIncome * 0.10) / 12)
}

export function calculateNegativeGearing(
  annualRentalIncome: number,
  loanAmount: number,
  interestRate: number,
  purchasePrice: number,
  combinedGrossIncome: number
): NegativeGearingResult {
  const annualInterestCost = loanAmount * interestRate

  // Deductible expenses
  const propertyManagement = annualRentalIncome * PROPERTY_MANAGEMENT_RATE
  const insurance = INSURANCE_ANNUAL_ESTIMATE
  const councilRates = COUNCIL_RATES_ANNUAL_ESTIMATE
  const waterRates = WATER_RATES_ANNUAL_ESTIMATE
  const maintenance = purchasePrice * MAINTENANCE_ANNUAL_PERCENT

  const annualDeductibleExpenses =
    propertyManagement + insurance + councilRates + waterRates + maintenance

  // Building depreciation (2.5% of building value p.a.)
  const buildingValue = purchasePrice * DEFAULT_BUILDING_VALUE_RATIO
  const annualDepreciation = buildingValue * BUILDING_DEPRECIATION_RATE

  // Net rental income (can be negative = negatively geared)
  const netRentalIncome =
    annualRentalIncome -
    annualInterestCost -
    annualDeductibleExpenses -
    annualDepreciation

  const marginalTaxRate = getMarginalTaxRate(combinedGrossIncome)

  // Negatively geared: tax saving on the loss at the marginal rate
  const taxSaving =
    netRentalIncome < 0 ? Math.abs(netRentalIncome) * marginalTaxRate : 0

  // Positively geared: additional tax payable on the net rental profit
  const rentalIncomeTax =
    netRentalIncome > 0 ? netRentalIncome * marginalTaxRate : 0

  // Monthly net benefit: positive = tax saving reduces cash cost; negative = extra tax owed
  const afterTaxCostReduction = (taxSaving - rentalIncomeTax) / 12

  return {
    annualRentalIncome,
    annualInterestCost: Math.round(annualInterestCost),
    annualDeductibleExpenses: Math.round(annualDeductibleExpenses),
    annualDepreciation: Math.round(annualDepreciation),
    netRentalIncome: Math.round(netRentalIncome),
    taxSaving: Math.round(taxSaving),
    rentalIncomeTax: Math.round(rentalIncomeTax),
    marginalTaxRate,
    afterTaxCostReduction: Math.round(afterTaxCostReduction),
  }
}
