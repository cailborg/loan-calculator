// APRA and lending standards
export const SERVICEABILITY_BUFFER = 0.03
export const SERVICEABILITY_FLOOR_RATE = 0.055
export const RENTAL_INCOME_ASSESSMENT_RATE = 0.80
export const MAX_LVR_WITHOUT_LMI = 0.80

// Purchase cost estimates
export const CONVEYANCING_ESTIMATE = 2500
export const INSPECTION_ESTIMATE = 850 // combined building + pest

// Ongoing cost defaults
export const PROPERTY_MANAGEMENT_RATE = 0.08
export const INSURANCE_ANNUAL_ESTIMATE = 1800
export const COUNCIL_RATES_ANNUAL_ESTIMATE = 2000
export const MAINTENANCE_ANNUAL_PERCENT = 0.01
export const WATER_RATES_ANNUAL_ESTIMATE = 1000

// Depreciation for negative gearing (building only, 2.5% over 40 years)
export const BUILDING_DEPRECIATION_RATE = 0.025
export const DEFAULT_BUILDING_VALUE_RATIO = 0.40 // building as % of purchase price

// Land value estimation
export const DEFAULT_LAND_VALUE_RATIO = 0.50

// Household Expenditure Measure (monthly)
export const HEM_BASE_SINGLE = 1600
export const HEM_BASE_COUPLE = 2500
export const HEM_PER_DEPENDANT = 500

// Credit card serviceability (monthly as % of limit)
export const CREDIT_CARD_MONTHLY_RATE = 0.038

// HECS repayment thresholds 2024-25
export const HECS_REPAYMENT_RATES = [
  { threshold: 54435, rate: 0.00 },
  { threshold: 62850, rate: 0.01 },
  { threshold: 66620, rate: 0.02 },
  { threshold: 70618, rate: 0.025 },
  { threshold: 74855, rate: 0.03 },
  { threshold: 79346, rate: 0.035 },
  { threshold: 84107, rate: 0.04 },
  { threshold: 89154, rate: 0.045 },
  { threshold: 94503, rate: 0.05 },
  { threshold: 100174, rate: 0.055 },
  { threshold: 106185, rate: 0.06 },
  { threshold: 112556, rate: 0.065 },
  { threshold: 119309, rate: 0.07 },
  { threshold: 126467, rate: 0.075 },
  { threshold: 134056, rate: 0.08 },
  { threshold: 142100, rate: 0.085 },
  { threshold: 150626, rate: 0.09 },
  { threshold: 159663, rate: 0.095 },
  { threshold: Infinity, rate: 0.10 },
]

// Australian income tax brackets 2024-25 (updated Stage 3 cuts)
export const TAX_BRACKETS = [
  { min: 0, max: 18200, rate: 0 },
  { min: 18200, max: 45000, rate: 0.16 },
  { min: 45000, max: 135000, rate: 0.30 },
  { min: 135000, max: 190000, rate: 0.37 },
  { min: 190000, max: Infinity, rate: 0.45 },
]

export const MEDICARE_LEVY_RATE = 0.02
