import { motion } from 'framer-motion'
import {
  ChartBar,
  ShieldCheck,
  ShieldWarning,
  CurrencyDollar,
  TrendUp,
  Receipt,
  Scales,
} from '@phosphor-icons/react'
import type { CalculatorResults } from '../../types'
import { Tooltip } from '../ui/Tooltip'

interface ResultsDashboardProps {
  results: CalculatorResults
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const item = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 200, damping: 25 },
  },
}

function fmt(n: number): string {
  return '$' + Math.abs(n).toLocaleString('en-AU', { maximumFractionDigits: 0 })
}

function MetricRow({
  label,
  value,
  tooltip,
  highlight,
}: {
  label: string
  value: string
  tooltip?: string
  highlight?: 'positive' | 'negative' | 'neutral'
}) {
  const colorClass =
    highlight === 'positive'
      ? 'text-emerald-accent'
      : highlight === 'negative'
        ? 'text-rose-accent'
        : 'text-charcoal'

  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-muted flex items-center">
        {label}
        {tooltip && <Tooltip content={tooltip} />}
      </span>
      <span className={`font-mono text-sm font-medium ${colorClass}`}>
        {value}
      </span>
    </div>
  )
}

export function ResultsDashboard({ results }: ResultsDashboardProps) {
  const { equity, purchaseCosts, serviceability, negativeGearing, cashFlow } =
    results

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-ghost">
          <ChartBar size={20} weight="duotone" className="text-charcoal" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Results
          </h2>
          <p className="text-sm text-muted">
            Investment analysis based on your inputs
          </p>
        </div>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        {/* Equity Position */}
        <motion.div
          variants={item}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-1"
        >
          <div className="flex items-center gap-2 mb-4">
            <Scales size={18} weight="duotone" className="text-blue-accent" />
            <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Equity Position
            </h3>
          </div>
          <div className="divide-y divide-whisper">
            <MetricRow
              label="Current LVR"
              value={`${(equity.currentLvr * 100).toFixed(1)}%`}
              tooltip="Your PPOR's Loan-to-Value Ratio"
              highlight={equity.currentLvr <= 0.8 ? 'positive' : 'negative'}
            />
            <MetricRow
              label="Usable Equity"
              value={fmt(equity.usableEquity)}
              tooltip="Available as deposit without cross-collateralisation. Calculated as 80% of property value minus outstanding loan."
              highlight="positive"
            />
            <MetricRow
              label="LVR After Release"
              value={`${(equity.lvrAfterEquityRelease * 100).toFixed(1)}%`}
            />
          </div>
        </motion.div>

        {/* Purchase Costs */}
        <motion.div
          variants={item}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-1"
        >
          <div className="flex items-center gap-2 mb-4">
            <Receipt size={18} weight="duotone" className="text-amber-accent" />
            <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Purchase Costs
            </h3>
          </div>
          <div className="divide-y divide-whisper">
            <MetricRow label="Stamp Duty" value={fmt(purchaseCosts.stampDuty)} />
            <MetricRow
              label="LMI"
              value={purchaseCosts.lmi > 0 ? fmt(purchaseCosts.lmi) : 'N/A'}
              tooltip="Lenders Mortgage Insurance applies when LVR exceeds 80%"
              highlight={purchaseCosts.lmi > 0 ? 'negative' : 'neutral'}
            />
            <MetricRow label="Conveyancing" value={fmt(purchaseCosts.conveyancing)} />
            <MetricRow label="Inspections" value={fmt(purchaseCosts.inspections)} />
            <div className="flex items-center justify-between py-2 pt-3">
              <span className="text-sm font-semibold text-charcoal">
                Total Upfront
              </span>
              <span className="font-mono text-sm font-bold text-charcoal">
                {fmt(purchaseCosts.totalUpfront)}
              </span>
            </div>
            <MetricRow
              label="Investment LVR"
              value={`${(purchaseCosts.lvrPercentage * 100).toFixed(1)}%`}
              highlight={
                purchaseCosts.lvrPercentage <= 0.8 ? 'positive' : 'negative'
              }
            />
            <MetricRow
              label="Loan Amount"
              value={fmt(purchaseCosts.loanAmount)}
            />
          </div>
        </motion.div>

        {/* Serviceability */}
        <motion.div
          variants={item}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-1"
        >
          <div className="flex items-center gap-2 mb-4">
            {serviceability.passesServiceability ? (
              <ShieldCheck
                size={18}
                weight="duotone"
                className="text-emerald-accent"
              />
            ) : (
              <ShieldWarning
                size={18}
                weight="duotone"
                className="text-rose-accent"
              />
            )}
            <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Serviceability
            </h3>
            <span
              className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${
                serviceability.passesServiceability
                  ? 'bg-emerald-bg text-emerald-accent'
                  : 'bg-rose-bg text-rose-accent'
              }`}
            >
              {serviceability.passesServiceability ? 'PASS' : 'FAIL'}
            </span>
          </div>
          <div className="divide-y divide-whisper">
            <MetricRow
              label="Max Borrowing Capacity"
              value={fmt(serviceability.maxBorrowingCapacity)}
              tooltip="Maximum loan amount you could service at the assessment rate"
              highlight={
                serviceability.passesServiceability ? 'positive' : 'negative'
              }
            />
            <MetricRow
              label="Assessment Rate"
              value={`${(serviceability.assessmentRate * 100).toFixed(2)}%`}
              tooltip="Banks assess your ability to repay at the higher of the actual rate or 5.5%, plus a 3% buffer"
            />
            <MetricRow
              label="Monthly Net Income"
              value={fmt(serviceability.monthlyNetIncome)}
            />
            <MetricRow
              label="Monthly Expenses"
              value={fmt(serviceability.monthlyExpenses)}
            />
            <MetricRow
              label="Monthly Surplus"
              value={
                (serviceability.monthlySurplus >= 0 ? '' : '-') +
                fmt(serviceability.monthlySurplus)
              }
              highlight={
                serviceability.monthlySurplus >= 0 ? 'positive' : 'negative'
              }
            />
            <MetricRow
              label="Debt-to-Income Ratio"
              value={`${serviceability.debtToIncomeRatio.toFixed(1)}x`}
              tooltip="Total debt divided by gross annual income. Most lenders cap at 6-7x"
              highlight={
                serviceability.debtToIncomeRatio <= 6 ? 'positive' : 'negative'
              }
            />
          </div>
        </motion.div>

        {/* Cash Flow & Negative Gearing */}
        <motion.div
          variants={item}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-1"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendUp size={18} weight="duotone" className="text-emerald-accent" />
            <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Cash Flow
            </h3>
          </div>
          <div className="divide-y divide-whisper">
            <MetricRow
              label="Monthly Rent"
              value={fmt(cashFlow.monthlyRentalIncome)}
              highlight="positive"
            />
            <MetricRow
              label="Monthly Mortgage"
              value={`-${fmt(cashFlow.monthlyMortgageRepayment)}`}
              highlight="negative"
            />
            <MetricRow
              label="Monthly Ongoing Costs"
              value={`-${fmt(cashFlow.monthlyOngoingCosts)}`}
              highlight="negative"
            />
            <div className="flex items-center justify-between py-2 pt-3">
              <span className="text-sm font-semibold text-charcoal">
                Net Cash Flow (pre-tax)
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  cashFlow.netMonthlyCashFlow >= 0
                    ? 'text-emerald-accent'
                    : 'text-rose-accent'
                }`}
              >
                {cashFlow.netMonthlyCashFlow >= 0 ? '' : '-'}
                {fmt(cashFlow.netMonthlyCashFlow)}/mo
              </span>
            </div>

            {negativeGearing.rentalIncomeTax > 0 && (
              <MetricRow
                label="Rental Income Tax"
                value={`-${fmt(negativeGearing.rentalIncomeTax / 12)}/mo`}
                tooltip={`Net rental profit of ${fmt(negativeGearing.netRentalIncome)}/yr is taxable at ${(negativeGearing.marginalTaxRate * 100).toFixed(0)}% marginal rate = ${fmt(negativeGearing.rentalIncomeTax)}/yr additional tax`}
                highlight="negative"
              />
            )}
            {negativeGearing.taxSaving > 0 && (
              <>
                <MetricRow
                  label="Negative Gearing Tax Benefit"
                  value={`+${fmt(negativeGearing.taxSaving / 12)}/mo`}
                  tooltip={`Annual tax saving of ${fmt(negativeGearing.taxSaving)} at ${(negativeGearing.marginalTaxRate * 100).toFixed(0)}% marginal rate`}
                  highlight="positive"
                />
                <div className="flex items-center justify-between py-2 pt-3">
                  <span className="text-sm font-semibold text-charcoal flex items-center">
                    Net Cash Flow (after tax)
                    <Tooltip content="Monthly cash flow after accounting for the tax benefit from negative gearing" />
                  </span>
                  <span
                    className={`font-mono text-sm font-bold ${
                      cashFlow.netMonthlyCashFlowAfterTax >= 0
                        ? 'text-emerald-accent'
                        : 'text-rose-accent'
                    }`}
                  >
                    {cashFlow.netMonthlyCashFlowAfterTax >= 0 ? '' : '-'}
                    {fmt(cashFlow.netMonthlyCashFlowAfterTax)}/mo
                  </span>
                </div>
              </>
            )}

            <MetricRow
              label="Gross Rental Yield"
              value={`${cashFlow.grossYield.toFixed(1)}%`}
              tooltip="Annual rent divided by purchase price"
            />
            <MetricRow
              label="Annual Land Tax"
              value={
                cashFlow.annualLandTax > 0
                  ? fmt(cashFlow.annualLandTax)
                  : 'Nil'
              }
            />
          </div>

          {/* Negative Gearing breakdown */}
          {negativeGearing.netRentalIncome < 0 && (
            <div className="mt-4 p-3 rounded-lg bg-blue-bg">
              <div className="flex items-center gap-2 mb-2">
                <CurrencyDollar
                  size={14}
                  weight="bold"
                  className="text-blue-accent"
                />
                <span className="text-xs font-semibold text-blue-accent uppercase tracking-wide">
                  Negative Gearing Breakdown
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-muted">
                  <span>Annual Rental Income</span>
                  <span className="font-mono">
                    {fmt(negativeGearing.annualRentalIncome)}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Interest Cost</span>
                  <span className="font-mono">
                    -{fmt(negativeGearing.annualInterestCost)}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Deductible Expenses</span>
                  <span className="font-mono">
                    -{fmt(negativeGearing.annualDeductibleExpenses)}
                  </span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Depreciation</span>
                  <span className="font-mono">
                    -{fmt(negativeGearing.annualDepreciation)}
                  </span>
                </div>
                <div className="flex justify-between font-medium text-charcoal pt-1 border-t border-blue-light">
                  <span>Net Rental Loss</span>
                  <span className="font-mono text-rose-accent">
                    -{fmt(negativeGearing.netRentalIncome)}
                  </span>
                </div>
                <div className="flex justify-between font-medium text-emerald-accent pt-1">
                  <span>Tax Saving ({(negativeGearing.marginalTaxRate * 100).toFixed(0)}%)</span>
                  <span className="font-mono">
                    {fmt(negativeGearing.taxSaving)}/yr
                  </span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </section>
  )
}
