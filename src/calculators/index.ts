import type { CalculatorInputs, CalculatorResults } from '../types'
import { calculateEquity } from './equity'
import { calculatePurchaseCosts } from './purchaseCosts'
import { calculateServiceability } from './serviceability'
import { calculateNegativeGearing } from './tax'
import { calculateCashFlow } from './cashFlow'
import { calculateCapitalGains } from './capitalGains'
import { MAX_LVR_WITHOUT_LMI } from '../data/constants'

export function calculateAll(inputs: CalculatorInputs): CalculatorResults {
  const { ppor, investment, income, exitScenario } = inputs

  // 1. Equity
  const equityRaw = calculateEquity(ppor)

  // 2. Purchase costs (using usable equity as deposit)
  const purchaseCosts = calculatePurchaseCosts(investment, equityRaw.usableEquity)

  // Compute actual PPOR LVR after the equity release (equityReleased is now known)
  const actualLvrAfterRelease =
    ppor.propertyValue > 0
      ? (ppor.outstandingLoan + purchaseCosts.equityReleased) / ppor.propertyValue
      : 0
  const equity = { ...equityRaw, lvrAfterEquityRelease: actualLvrAfterRelease }

  // 3. Annual rental income
  const annualRentalIncome = investment.weeklyRent * 52

  // 4. Negative gearing
  // Use the higher earner's income for marginal tax rate — in Australia rental losses
  // are assessed against individual income, and investors typically hold the property
  // in the higher earner's name to maximise the tax benefit.
  const primaryIncome = Math.max(income.applicant1Income, income.applicant2Income, income.otherIncome)
  const negativeGearing = calculateNegativeGearing(
    annualRentalIncome,
    purchaseCosts.loanAmount,
    investment.interestRate,
    investment.purchasePrice,
    primaryIncome
  )

  // 5. Serviceability — PPOR loan increases by equityReleased (new loan against PPOR)
  const newPporLoan = ppor.outstandingLoan + purchaseCosts.equityReleased
  const serviceability = calculateServiceability(
    income,
    annualRentalIncome,
    purchaseCosts.loanAmount,
    investment.interestRate,
    newPporLoan,
    ppor.currentInterestRate
  )

  // 6. Cash flow
  const cashFlow = calculateCashFlow(
    investment,
    purchaseCosts.loanAmount,
    negativeGearing.afterTaxCostReduction
  )

  // 7. Capital gains / exit scenario
  const capitalGains = calculateCapitalGains(
    investment,
    purchaseCosts,
    cashFlow,
    exitScenario,
    primaryIncome
  )

  // 8. Warnings and suggestions
  const warnings: string[] = []
  const suggestions: string[] = []

  if (purchaseCosts.lmi > 0) {
    warnings.push(
      `Lenders Mortgage Insurance (LMI) of $${purchaseCosts.lmi.toLocaleString()} applies as your LVR exceeds 80%.`
    )
  }

  if (!serviceability.passesServiceability) {
    warnings.push(
      `You may not pass the bank's serviceability assessment. Your proposed loan of $${purchaseCosts.loanAmount.toLocaleString()} exceeds your estimated maximum borrowing capacity of $${serviceability.maxBorrowingCapacity.toLocaleString()}.`
    )
  }

  if (serviceability.debtToIncomeRatio > 6) {
    warnings.push(
      `Your debt-to-income ratio of ${serviceability.debtToIncomeRatio.toFixed(1)}x is above the typical lender limit of 6x.`
    )
  }

  if (cashFlow.netMonthlyCashFlow < 0) {
    warnings.push(
      `This property is negatively geared with a pre-tax shortfall of $${Math.abs(cashFlow.netMonthlyCashFlow).toLocaleString()}/month.`
    )
  }

  if (equity.usableEquity < purchaseCosts.totalUpfront) {
    warnings.push(
      `Your usable equity of $${equity.usableEquity.toLocaleString()} may not cover the total upfront costs of $${purchaseCosts.totalUpfront.toLocaleString()}. You may need additional savings.`
    )
  }

  // Suggestions
  if (
    purchaseCosts.lvrPercentage > MAX_LVR_WITHOUT_LMI &&
    purchaseCosts.lvrPercentage < 0.85
  ) {
    const targetDeposit = investment.purchasePrice * 0.20
    const additionalNeeded = Math.round(
      targetDeposit - (investment.purchasePrice - purchaseCosts.loanAmount)
    )
    if (additionalNeeded > 0) {
      suggestions.push(
        `An additional $${additionalNeeded.toLocaleString()} in deposit would bring your LVR to 80% and avoid LMI.`
      )
    }
  }

  if (
    cashFlow.netMonthlyCashFlow < -500 &&
    investment.loanType === 'principal-and-interest'
  ) {
    suggestions.push(
      `Switching to interest-only repayments could improve your monthly cash flow. Consider this for the initial years of the investment.`
    )
  }

  if (negativeGearing.taxSaving > 0) {
    suggestions.push(
      `The negative gearing tax benefit of $${negativeGearing.taxSaving.toLocaleString()}/year ($${negativeGearing.afterTaxCostReduction.toLocaleString()}/month) will reduce your after-tax holding cost.`
    )
  }

  if (cashFlow.grossYield < 3) {
    suggestions.push(
      `The gross rental yield of ${cashFlow.grossYield.toFixed(1)}% is below the typical 3-5% range. Consider whether the expected capital growth justifies the lower yield.`
    )
  }

  return {
    equity,
    purchaseCosts,
    serviceability,
    negativeGearing,
    cashFlow,
    capitalGains,
    warnings,
    suggestions,
  }
}
