import type {
  InvestmentPropertyDetails,
  PurchaseCostsResult,
  CashFlowResult,
  ExitScenarioDetails,
  CapitalGainsResult,
} from '../types'
import { getMarginalTaxRate } from './tax'
import { calculateRemainingBalance } from './mortgage'

// Fixed estimate for legal/conveyancing costs at sale
const SELLING_LEGAL_ESTIMATE = 1800

export function calculateCapitalGains(
  investment: InvestmentPropertyDetails,
  purchaseCosts: PurchaseCostsResult,
  cashFlow: CashFlowResult,
  exitScenario: ExitScenarioDetails,
  primaryIncome: number
): CapitalGainsResult {
  const { annualGrowthRate, yearsToHold, agentCommissionRate } = exitScenario
  const { purchasePrice, loanType, interestRate, loanTermYears, interestOnlyPeriodYears } =
    investment

  // Projected sale price using compound growth
  const estimatedSalePrice =
    purchasePrice > 0
      ? Math.round(purchasePrice * Math.pow(1 + annualGrowthRate, yearsToHold))
      : 0

  // Cost base = purchase price + acquisition costs (stamp duty, conveyancing, inspections)
  // Note: LMI is a borrowing cost, not an acquisition cost for CGT cost base purposes
  const costBase =
    purchasePrice +
    purchaseCosts.stampDuty +
    purchaseCosts.conveyancing +
    purchaseCosts.inspections

  // Capital gain (can be negative = capital loss)
  const capitalGain = estimatedSalePrice - costBase

  // 50% CGT discount applies for assets held > 12 months (minimum is 1 year here)
  const taxableCapitalGain = capitalGain > 0 ? Math.round(capitalGain * 0.5) : capitalGain

  // CGT payable at the higher earner's marginal rate (same as negative gearing)
  const marginalTaxRate = getMarginalTaxRate(primaryIncome)
  const cgtPayable = taxableCapitalGain > 0 ? Math.round(taxableCapitalGain * marginalTaxRate) : 0

  // Selling costs
  const agentFees = Math.round(estimatedSalePrice * agentCommissionRate)
  const legalFees = SELLING_LEGAL_ESTIMATE
  const totalSellingCosts = agentFees + legalFees

  // Outstanding investment loan balance at time of sale
  const outstandingLoanAtSale = calculateRemainingBalance(
    purchaseCosts.loanAmount,
    interestRate,
    loanTermYears,
    loanType,
    yearsToHold,
    interestOnlyPeriodYears
  )

  // Net proceeds waterfall
  const grossProceedsAfterCosts = estimatedSalePrice - totalSellingCosts - outstandingLoanAtSale
  const netProceedsAfterCGT = grossProceedsAfterCosts - cgtPayable

  // Initial equity deployed from PPOR (deposit + acquisition costs)
  const equityDeployed = purchaseCosts.equityReleased

  // Net gain from sale alone (excluding holding costs)
  const netGainFromSale = netProceedsAfterCGT - equityDeployed

  // Cumulative after-tax cash flows over holding period
  // (negative = you paid out of pocket each year; positive = net income)
  const cumulativeNetCashFlow = Math.round(
    cashFlow.netMonthlyCashFlowAfterTax * 12 * yearsToHold
  )

  // Total economic gain = sale gain + cash flows over holding period
  const totalEconomicGain = netGainFromSale + cumulativeNetCashFlow

  // Simple annualised return on equity deployed
  // Uses total economic gain spread over years, as a % of equity deployed
  const annualisedReturn =
    equityDeployed > 0 ? (totalEconomicGain / equityDeployed / yearsToHold) * 100 : 0

  return {
    estimatedSalePrice,
    costBase,
    capitalGain,
    taxableCapitalGain,
    cgtPayable,
    agentFees,
    legalFees,
    totalSellingCosts,
    outstandingLoanAtSale,
    grossProceedsAfterCosts,
    netProceedsAfterCGT,
    equityDeployed,
    netGainFromSale,
    cumulativeNetCashFlow,
    totalEconomicGain,
    annualisedReturn,
    marginalTaxRate,
  }
}
