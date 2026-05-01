import type { InvestmentPropertyDetails, CashFlowResult } from '../types'
import {
  PROPERTY_MANAGEMENT_RATE,
  INSURANCE_ANNUAL_ESTIMATE,
  COUNCIL_RATES_ANNUAL_ESTIMATE,
  MAINTENANCE_ANNUAL_PERCENT,
  WATER_RATES_ANNUAL_ESTIMATE,
} from '../data/constants'
import { calculateLandTax, estimateLandValue } from '../data/landTax'
import { calculateMonthlyRepayment } from './mortgage'

export function calculateCashFlow(
  investment: InvestmentPropertyDetails,
  loanAmount: number,
  monthlyNegativeGearingBenefit: number
): CashFlowResult {
  const { weeklyRent, purchasePrice, state, loanType, interestRate, loanTermYears } =
    investment

  // Rental income (actual, not the 80% bank assessment)
  const annualRent = weeklyRent * 52
  const monthlyRentalIncome = annualRent / 12

  // Mortgage repayment
  const monthlyMortgageRepayment = calculateMonthlyRepayment(
    loanAmount,
    interestRate,
    loanTermYears,
    loanType
  )

  // Ongoing costs (monthly)
  const propertyManagement = (annualRent * PROPERTY_MANAGEMENT_RATE) / 12
  const insurance = INSURANCE_ANNUAL_ESTIMATE / 12
  const councilRates = COUNCIL_RATES_ANNUAL_ESTIMATE / 12
  const waterRates = WATER_RATES_ANNUAL_ESTIMATE / 12
  const maintenance = (purchasePrice * MAINTENANCE_ANNUAL_PERCENT) / 12

  const landValue = estimateLandValue(purchasePrice, investment.estimatedLandValue)
  const annualLandTax = calculateLandTax(landValue, state)
  const monthlyLandTax = annualLandTax / 12

  const monthlyOngoingCosts =
    propertyManagement +
    insurance +
    councilRates +
    waterRates +
    maintenance +
    monthlyLandTax

  // Net cash flow
  const netMonthlyCashFlow =
    monthlyRentalIncome - monthlyMortgageRepayment - monthlyOngoingCosts

  const netMonthlyCashFlowAfterTax =
    netMonthlyCashFlow + monthlyNegativeGearingBenefit

  // Yields
  // Net yield = (rent - ongoing costs) / purchase price — standard AU definition, excludes financing
  const grossYield = purchasePrice > 0 ? (annualRent / purchasePrice) * 100 : 0
  const annualOngoingCosts = monthlyOngoingCosts * 12
  const netYield =
    purchasePrice > 0
      ? ((annualRent - annualOngoingCosts) / purchasePrice) * 100
      : 0
  const annualTaxSaving = monthlyNegativeGearingBenefit * 12
  const netYieldAfterTax =
    purchasePrice > 0
      ? ((annualRent - annualOngoingCosts + annualTaxSaving) / purchasePrice) * 100
      : 0

  return {
    monthlyRentalIncome: Math.round(monthlyRentalIncome),
    monthlyMortgageRepayment: Math.round(monthlyMortgageRepayment),
    monthlyOngoingCosts: Math.round(monthlyOngoingCosts),
    monthlyNegativeGearingBenefit: Math.round(monthlyNegativeGearingBenefit),
    netMonthlyCashFlow: Math.round(netMonthlyCashFlow),
    netMonthlyCashFlowAfterTax: Math.round(netMonthlyCashFlowAfterTax),
    annualLandTax,
    grossYield: Math.round(grossYield * 100) / 100,
    netYield: Math.round(netYield * 100) / 100,
    netYieldAfterTax: Math.round(netYieldAfterTax * 100) / 100,
  }
}
