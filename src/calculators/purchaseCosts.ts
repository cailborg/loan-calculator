import type { InvestmentPropertyDetails, PurchaseCostsResult } from '../types'
import { CONVEYANCING_ESTIMATE, INSPECTION_ESTIMATE } from '../data/constants'
import { calculateStampDuty } from '../data/stampDuty'
import { calculateLmi } from '../data/lmi'

export function calculatePurchaseCosts(
  investment: InvestmentPropertyDetails,
  availableDeposit: number
): PurchaseCostsResult {
  const { purchasePrice, state } = investment

  if (purchasePrice <= 0) {
    return {
      stampDuty: 0,
      lmi: 0,
      conveyancing: 0,
      inspections: 0,
      totalUpfront: 0,
      loanAmount: 0,
      lvrPercentage: 0,
      depositRequired: 0,
      equityReleased: 0,
      depositForProperty: 0,
    }
  }

  const stampDuty = calculateStampDuty(purchasePrice, state)
  const conveyancing = CONVEYANCING_ESTIMATE
  const inspections = INSPECTION_ESTIMATE

  // Total costs that must be paid upfront (not part of the loan)
  const upfrontCosts = stampDuty + conveyancing + inspections

  // Use the user-specified deposit percentage, capped by available equity.
  const targetDeposit = purchasePrice * (investment.depositPercent / 100)
  const availableForDeposit = Math.max(0, availableDeposit - upfrontCosts)
  const depositForProperty = Math.min(availableForDeposit, targetDeposit)
  const loanAmount = Math.max(0, purchasePrice - depositForProperty)

  const lvrPercentage = loanAmount / purchasePrice

  // Calculate LMI based on LVR (state-specific stamp duty on premium)
  const lmi = calculateLmi(loanAmount, purchasePrice, state)

  // Total deposit required = deposit toward property + upfront costs + LMI
  const totalDepositRequired = purchasePrice - loanAmount + upfrontCosts + lmi

  // Total equity drawn from PPOR = deposit going to property + upfront costs paid from equity
  const equityReleased = depositForProperty + upfrontCosts

  return {
    stampDuty,
    lmi,
    conveyancing,
    inspections,
    totalUpfront: upfrontCosts + lmi,
    loanAmount,
    lvrPercentage,
    depositRequired: totalDepositRequired,
    equityReleased,
    depositForProperty,
  }
}
