import type { LoanType } from '../types'

export function calculateMonthlyRepayment(
  principal: number,
  annualRate: number,
  termYears: number,
  type: LoanType
): number {
  if (principal <= 0 || annualRate <= 0 || termYears <= 0) return 0

  const monthlyRate = annualRate / 12

  if (type === 'interest-only') {
    return principal * monthlyRate
  }

  // P&I amortization: M = P * r(1+r)^n / ((1+r)^n - 1)
  const n = termYears * 12
  const factor = Math.pow(1 + monthlyRate, n)
  return (principal * monthlyRate * factor) / (factor - 1)
}

// Remaining principal balance after yearsElapsed.
// For IO loans: no principal reduction during the IO period; P&I amortisation starts after.
export function calculateRemainingBalance(
  principal: number,
  annualRate: number,
  termYears: number,
  type: LoanType,
  yearsElapsed: number,
  interestOnlyPeriodYears: number = 0
): number {
  if (principal <= 0 || annualRate <= 0) return 0
  if (yearsElapsed <= 0) return principal

  const r = annualRate / 12

  if (type === 'interest-only') {
    const piStartYear = interestOnlyPeriodYears
    if (yearsElapsed <= piStartYear) {
      // Still in IO period — no principal reduction
      return principal
    }
    // IO period has ended; switch to P&I on remaining term
    const remainingTermYears = Math.max(1, termYears - piStartYear)
    const piYearsElapsed = yearsElapsed - piStartYear
    const n = remainingTermYears * 12
    const t = Math.min(piYearsElapsed * 12, n)
    const factor = Math.pow(1 + r, n)
    const factorElapsed = Math.pow(1 + r, t)
    return Math.max(0, Math.round(principal * (factor - factorElapsed) / (factor - 1)))
  }

  // P&I amortisation
  const n = termYears * 12
  const t = Math.min(yearsElapsed * 12, n)
  const factor = Math.pow(1 + r, n)
  const factorElapsed = Math.pow(1 + r, t)
  return Math.max(0, Math.round(principal * (factor - factorElapsed) / (factor - 1)))
}

export function calculateMaxLoanFromRepayment(
  monthlyRepayment: number,
  annualRate: number,
  termYears: number
): number {
  if (monthlyRepayment <= 0 || annualRate <= 0 || termYears <= 0) return 0

  const monthlyRate = annualRate / 12
  const n = termYears * 12
  const factor = Math.pow(1 + monthlyRate, n)

  // Reverse of amortization formula
  return (monthlyRepayment * (factor - 1)) / (monthlyRate * factor)
}
