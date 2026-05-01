import type { IncomeDetails, ServiceabilityResult } from '../types'
import {
  SERVICEABILITY_BUFFER,
  SERVICEABILITY_FLOOR_RATE,
  RENTAL_INCOME_ASSESSMENT_RATE,
  HEM_BASE_SINGLE,
  HEM_BASE_COUPLE,
  HEM_PER_DEPENDANT,
  CREDIT_CARD_MONTHLY_RATE,
} from '../data/constants'
import { estimateAnnualTax, estimateHecsRepayment } from './tax'
import { calculateMaxLoanFromRepayment, calculateMonthlyRepayment } from './mortgage'

export function calculateServiceability(
  income: IncomeDetails,
  annualRentalIncome: number,
  proposedLoanAmount: number,
  investmentInterestRate: number,
  pporOutstandingLoan: number,
  pporInterestRate: number
): ServiceabilityResult {
  // Assessment rate: higher of actual rate or floor, plus buffer
  const assessmentRate =
    Math.max(investmentInterestRate, SERVICEABILITY_FLOOR_RATE) +
    SERVICEABILITY_BUFFER

  // Gross income (annual)
  const assessedRentalIncome =
    annualRentalIncome * RENTAL_INCOME_ASSESSMENT_RATE
  const totalGrossAnnual =
    income.applicant1Income +
    income.applicant2Income +
    income.otherIncome +
    assessedRentalIncome

  // Net income after tax — rental income is added to the higher earner's income and
  // taxed at their marginal rate, matching how the ATO combines rental with employment income.
  const higherIncome = Math.max(income.applicant1Income, income.applicant2Income)
  const lowerIncome = Math.min(income.applicant1Income, income.applicant2Income)
  const tax1 = estimateAnnualTax(higherIncome + assessedRentalIncome)
  const tax2 = estimateAnnualTax(lowerIncome)
  const taxOnOther = estimateAnnualTax(income.otherIncome)

  const totalAnnualTax = tax1 + tax2 + taxOnOther
  const monthlyNetIncome = (totalGrossAnnual - totalAnnualTax) / 12

  // Expenses (monthly)
  const hasPartner = income.applicant2Income > 0
  const hemBase = hasPartner ? HEM_BASE_COUPLE : HEM_BASE_SINGLE
  const hemTotal = hemBase + income.dependants * HEM_PER_DEPENDANT
  const monthlyLivingExpenses = Math.max(income.livingExpenses, hemTotal)

  // Debt commitments (monthly)
  const creditCardCommitment =
    income.existingDebts.creditCardLimits * CREDIT_CARD_MONTHLY_RATE
  const carLoanMonthly = income.existingDebts.carLoans / 12
  const otherLoanMonthly = income.existingDebts.otherLoans / 12
  const hecsMonthly1 = estimateHecsRepayment(
    income.applicant1Income,
    income.existingDebts.hecsDebt1
  )
  const hecsMonthly2 = estimateHecsRepayment(
    income.applicant2Income,
    income.existingDebts.hecsDebt2
  )

  // Existing PPOR repayment at assessment rate
  const pporRepaymentAtAssessment = calculateMonthlyRepayment(
    pporOutstandingLoan,
    Math.max(pporInterestRate, SERVICEABILITY_FLOOR_RATE) + SERVICEABILITY_BUFFER,
    30,
    'principal-and-interest'
  )

  const monthlyExpenses =
    monthlyLivingExpenses +
    creditCardCommitment +
    carLoanMonthly +
    otherLoanMonthly +
    hecsMonthly1 +
    hecsMonthly2 +
    pporRepaymentAtAssessment

  const monthlySurplus = monthlyNetIncome - monthlyExpenses

  // Max borrowing capacity from surplus
  const maxBorrowingCapacity =
    monthlySurplus > 0
      ? calculateMaxLoanFromRepayment(monthlySurplus, assessmentRate, 30)
      : 0

  // Check if proposed loan passes
  const proposedRepayment = calculateMonthlyRepayment(
    proposedLoanAmount,
    assessmentRate,
    30,
    'principal-and-interest'
  )
  const passesServiceability = proposedRepayment <= monthlySurplus

  // Debt-to-income ratio
  const totalDebt =
    proposedLoanAmount +
    pporOutstandingLoan +
    income.existingDebts.carLoans +
    income.existingDebts.otherLoans
  const debtToIncomeRatio =
    totalGrossAnnual > 0 ? totalDebt / totalGrossAnnual : 0

  return {
    maxBorrowingCapacity: Math.round(Math.max(0, maxBorrowingCapacity)),
    assessmentRate,
    monthlyGrossIncome: Math.round(totalGrossAnnual / 12),
    monthlyNetIncome: Math.round(monthlyNetIncome),
    monthlyExpenses: Math.round(monthlyExpenses),
    monthlySurplus: Math.round(monthlySurplus),
    passesServiceability,
    debtToIncomeRatio: Math.round(debtToIncomeRatio * 100) / 100,
    requiredLoanAmount: proposedLoanAmount,
  }
}
