import { useState, useCallback } from 'react'
import { AustralianState } from '../types'
import type { CalculatorInputs, PporDetails, InvestmentPropertyDetails, IncomeDetails, ExitScenarioDetails } from '../types'

const DEFAULT_PPOR: PporDetails = {
  propertyValue: 2300000,
  outstandingLoan: 493000,
  currentInterestRate: 0.057,
}

const DEFAULT_INVESTMENT: InvestmentPropertyDetails = {
  purchasePrice: 1100000,
  state: AustralianState.NSW,
  weeklyRent: 800,
  loanType: 'principal-and-interest',
  interestRate: 0.063,
  loanTermYears: 30,
  interestOnlyPeriodYears: 5,
  estimatedLandValue: null,
  depositPercent: 20,
}

const DEFAULT_EXIT_SCENARIO: ExitScenarioDetails = {
  annualGrowthRate: 0.05,      // 5% per year
  yearsToHold: 10,
  agentCommissionRate: 0.025,  // 2.5%
}

const DEFAULT_INCOME: IncomeDetails = {
  applicant1Income: 150000,
  applicant2Income: 72000,
  otherIncome: 0,
  existingDebts: {
    creditCardLimits: 0,
    carLoans: 0,
    hecsDebt1: 0,
    hecsDebt2: 0,
    otherLoans: 0,
  },
  dependants: 2,
  livingExpenses: 3500,
}

export function useCalculatorForm() {
  const [ppor, setPpor] = useState<PporDetails>(DEFAULT_PPOR)
  const [investment, setInvestment] = useState<InvestmentPropertyDetails>(DEFAULT_INVESTMENT)
  const [income, setIncome] = useState<IncomeDetails>(DEFAULT_INCOME)
  const [exitScenario, setExitScenario] = useState<ExitScenarioDetails>(DEFAULT_EXIT_SCENARIO)

  const updatePpor = useCallback(
    (updates: Partial<PporDetails>) => setPpor((prev) => ({ ...prev, ...updates })),
    []
  )

  const updateInvestment = useCallback(
    (updates: Partial<InvestmentPropertyDetails>) =>
      setInvestment((prev) => ({ ...prev, ...updates })),
    []
  )

  const updateIncome = useCallback(
    (updates: Partial<IncomeDetails>) =>
      setIncome((prev) => ({ ...prev, ...updates })),
    []
  )

  const updateDebts = useCallback(
    (updates: Partial<IncomeDetails['existingDebts']>) =>
      setIncome((prev) => ({
        ...prev,
        existingDebts: { ...prev.existingDebts, ...updates },
      })),
    []
  )

  const updateExitScenario = useCallback(
    (updates: Partial<ExitScenarioDetails>) =>
      setExitScenario((prev) => ({ ...prev, ...updates })),
    []
  )

  const inputs: CalculatorInputs = { ppor, investment, income, exitScenario }

  return {
    inputs,
    ppor,
    investment,
    income,
    exitScenario,
    updatePpor,
    updateInvestment,
    updateIncome,
    updateDebts,
    updateExitScenario,
  }
}
