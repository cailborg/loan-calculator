export const AustralianState = {
  NSW: 'NSW',
  VIC: 'VIC',
  QLD: 'QLD',
  SA: 'SA',
  WA: 'WA',
  TAS: 'TAS',
  NT: 'NT',
  ACT: 'ACT',
} as const

export type AustralianState = (typeof AustralianState)[keyof typeof AustralianState]

export const STATE_LABELS: Record<AustralianState, string> = {
  [AustralianState.NSW]: 'New South Wales',
  [AustralianState.VIC]: 'Victoria',
  [AustralianState.QLD]: 'Queensland',
  [AustralianState.SA]: 'South Australia',
  [AustralianState.WA]: 'Western Australia',
  [AustralianState.TAS]: 'Tasmania',
  [AustralianState.NT]: 'Northern Territory',
  [AustralianState.ACT]: 'Australian Capital Territory',
}

export type LoanType = 'principal-and-interest' | 'interest-only'

export interface PporDetails {
  propertyValue: number
  outstandingLoan: number
  currentInterestRate: number
}

export interface InvestmentPropertyDetails {
  purchasePrice: number
  state: AustralianState
  weeklyRent: number
  loanType: LoanType
  interestRate: number
  loanTermYears: number
  interestOnlyPeriodYears: number
  estimatedLandValue: number | null // null = use default ratio
  depositPercent: number // deposit as % of purchase price (e.g. 20 = 20%)
}

export interface ExistingDebts {
  creditCardLimits: number
  carLoans: number
  hecsDebt1: number  // Applicant 1 HECS/HELP balance
  hecsDebt2: number  // Applicant 2 HECS/HELP balance
  otherLoans: number
}

export interface IncomeDetails {
  applicant1Income: number
  applicant2Income: number
  otherIncome: number
  existingDebts: ExistingDebts
  dependants: number
  livingExpenses: number
}

export interface EquityResult {
  currentLvr: number
  usableEquity: number
  lvrAfterEquityRelease: number
  maxEquityRelease: number
  pporValue: number
  pporLoan: number
}

export interface PurchaseCostsResult {
  stampDuty: number
  lmi: number
  conveyancing: number
  inspections: number
  totalUpfront: number
  loanAmount: number
  lvrPercentage: number
  depositRequired: number
  equityReleased: number   // total drawn from PPOR (deposit + upfront costs)
  depositForProperty: number
}

export interface ServiceabilityResult {
  maxBorrowingCapacity: number
  assessmentRate: number
  monthlyGrossIncome: number
  monthlyNetIncome: number
  monthlyExpenses: number
  monthlySurplus: number
  passesServiceability: boolean
  debtToIncomeRatio: number
  requiredLoanAmount: number
}

export interface NegativeGearingResult {
  annualRentalIncome: number
  annualInterestCost: number
  annualDeductibleExpenses: number
  annualDepreciation: number
  netRentalIncome: number
  taxSaving: number          // Annual tax saving when negatively geared (0 if positively geared)
  rentalIncomeTax: number    // Annual tax liability when positively geared (0 if negatively geared)
  marginalTaxRate: number
  afterTaxCostReduction: number  // Monthly net benefit (positive = tax saving, negative = tax cost)
}

export interface CashFlowResult {
  monthlyRentalIncome: number
  monthlyMortgageRepayment: number
  monthlyOngoingCosts: number
  monthlyNegativeGearingBenefit: number
  netMonthlyCashFlow: number
  netMonthlyCashFlowAfterTax: number
  annualLandTax: number
  grossYield: number
  netYield: number
  netYieldAfterTax: number
}

export interface ExitScenarioDetails {
  annualGrowthRate: number    // e.g. 0.05 = 5% per year
  yearsToHold: number         // minimum 1
  agentCommissionRate: number // e.g. 0.025 = 2.5%
}

export interface CalculatorInputs {
  ppor: PporDetails
  investment: InvestmentPropertyDetails
  income: IncomeDetails
  exitScenario: ExitScenarioDetails
}

export interface CapitalGainsResult {
  estimatedSalePrice: number
  costBase: number                       // purchase price + acquisition costs
  capitalGain: number                    // sale price - cost base
  taxableCapitalGain: number             // after 50% CGT discount (held > 12 months)
  cgtPayable: number                     // at marginal tax rate
  agentFees: number
  legalFees: number
  totalSellingCosts: number
  outstandingLoanAtSale: number
  grossProceedsAfterCosts: number        // sale - selling costs - loan
  netProceedsAfterCGT: number            // gross proceeds - CGT
  equityDeployed: number                 // initial equity drawn from PPOR
  netGainFromSale: number                // net proceeds - equity deployed
  cumulativeNetCashFlow: number          // total after-tax monthly cash flows × 12 × years
  totalEconomicGain: number              // net gain from sale + cumulative cash flows
  annualisedReturn: number               // simple % per year on equity deployed
  marginalTaxRate: number
}

export interface CalculatorResults {
  equity: EquityResult
  purchaseCosts: PurchaseCostsResult
  serviceability: ServiceabilityResult
  negativeGearing: NegativeGearingResult
  cashFlow: CashFlowResult
  capitalGains: CapitalGainsResult
  warnings: string[]
  suggestions: string[]
}
