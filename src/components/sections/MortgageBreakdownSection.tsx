import { motion } from 'framer-motion'
import { ArrowRight, House, Buildings, Coins } from '@phosphor-icons/react'
import type { CalculatorResults, PporDetails, InvestmentPropertyDetails } from '../../types'
import { calculateMonthlyRepayment } from '../../calculators/mortgage'
import { Tooltip } from '../ui/Tooltip'

interface MortgageBreakdownSectionProps {
  ppor: PporDetails
  investment: InvestmentPropertyDetails
  results: CalculatorResults
}

function fmt(n: number): string {
  return '$' + Math.abs(Math.round(n)).toLocaleString('en-AU')
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="h-1.5 w-full rounded-full bg-ghost overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ type: 'spring' as const, stiffness: 120, damping: 20, delay: 0.1 }}
      />
    </div>
  )
}

export function MortgageBreakdownSection({
  ppor,
  investment,
  results,
}: MortgageBreakdownSectionProps) {
  const { purchaseCosts, cashFlow, negativeGearing, serviceability } = results

  // PPOR loan increases by the equity released for the investment deposit + costs
  const newPporLoan = ppor.outstandingLoan + purchaseCosts.equityReleased
  const pporMonthlyOriginal = calculateMonthlyRepayment(
    ppor.outstandingLoan,
    ppor.currentInterestRate,
    30,
    'principal-and-interest'
  )
  const pporMonthly = calculateMonthlyRepayment(
    newPporLoan,
    ppor.currentInterestRate,
    30,
    'principal-and-interest'
  )
  const pporMonthlyIncrease = pporMonthly - pporMonthlyOriginal

  // Investment repayment
  const investmentMonthly = cashFlow.monthlyMortgageRepayment

  // Rent covers this much of the investment mortgage
  const rentCoverage = Math.min(cashFlow.monthlyRentalIncome, investmentMonthly)
  const rentCoveragePct = investmentMonthly > 0 ? (rentCoverage / investmentMonthly) * 100 : 0

  // Total pre-tax shortfall = rent minus mortgage AND all ongoing costs.
  // This matches the warning message and is the true out-of-pocket before tax.
  const investmentIncomeShorfall = Math.max(0, -cashFlow.netMonthlyCashFlow)

  // After tax: negative gearing benefit reduces the effective shortfall
  const investmentShortfallAfterTax = Math.max(
    0,
    investmentIncomeShorfall - negativeGearing.afterTaxCostReduction
  )

  // Total monthly income needed for both mortgages
  const totalFromIncomeAfterTax = pporMonthly + investmentShortfallAfterTax

  // As % of net monthly income
  const monthlyNetIncome = serviceability.monthlyNetIncome
  const incomeCommitmentPct =
    monthlyNetIncome > 0 ? (totalFromIncomeAfterTax / monthlyNetIncome) * 100 : 0

  // Positively geared: total cash flow (after all costs) is positive
  const isPositivelyGeared = cashFlow.netMonthlyCashFlow >= 0

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-ghost">
          <Coins size={20} weight="duotone" className="text-charcoal" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Mortgage Coverage
          </h2>
          <p className="text-sm text-muted">
            How rent and income cover each mortgage
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* PPOR */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring' as const, stiffness: 200, damping: 25 }}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <House size={16} weight="duotone" className="text-blue-accent" />
            <span className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              PPOR Mortgage
            </span>
          </div>

          <div>
            <p className="font-mono text-2xl font-bold text-charcoal">
              {fmt(pporMonthly)}
              <span className="text-sm font-normal text-muted ml-1">/month</span>
            </p>
            <p className="text-xs text-subtle mt-0.5">
              P&I · {fmt(newPporLoan)} loan · {(ppor.currentInterestRate * 100).toFixed(2)}%
            </p>
          </div>

          {/* Show loan breakdown if equity was released */}
          {purchaseCosts.equityReleased > 0 && (
            <div className="rounded-lg bg-blue-bg p-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-muted">
                <span>Original PPOR loan</span>
                <span className="font-mono">{fmt(ppor.outstandingLoan)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>
                  Equity released for deposit
                  <Tooltip content="Your PPOR loan increases by this amount to fund the investment deposit and upfront costs. This is a separate equity loan secured against your PPOR." />
                </span>
                <span className="font-mono text-rose-accent">+{fmt(purchaseCosts.equityReleased)}</span>
              </div>
              <div className="flex justify-between font-semibold text-charcoal border-t border-blue-light pt-1.5">
                <span>New PPOR loan total</span>
                <span className="font-mono">{fmt(newPporLoan)}</span>
              </div>
              <div className="flex justify-between text-rose-accent font-medium border-t border-blue-light pt-1.5">
                <span>Repayment increase</span>
                <span className="font-mono">+{fmt(pporMonthlyIncrease)}/mo</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm pt-1">
              <span className="font-medium text-charcoal">From your income</span>
              <span className="font-mono font-bold text-charcoal">{fmt(pporMonthly)}/mo</span>
            </div>
          </div>
        </motion.div>

        {/* Investment */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring' as const, stiffness: 200, damping: 25, delay: 0.06 }}
          className="rounded-2xl border border-whisper bg-surface p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Buildings size={16} weight="duotone" className="text-emerald-accent" />
            <span className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Investment Mortgage
            </span>
          </div>

          <div>
            <p className="font-mono text-2xl font-bold text-charcoal">
              {fmt(investmentMonthly)}
              <span className="text-sm font-normal text-muted ml-1">/month</span>
            </p>
            <p className="text-xs text-subtle mt-0.5">
              {investment.loanType === 'interest-only' ? 'IO' : 'P&I'} ·{' '}
              {fmt(purchaseCosts.loanAmount)} loan · {(investment.interestRate * 100).toFixed(2)}%
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">
                Covered by rent
                <Tooltip content={`${rentCoveragePct.toFixed(0)}% of the mortgage is funded by rental income of ${fmt(cashFlow.monthlyRentalIncome)}/mo`} />
              </span>
              <span className="font-mono font-medium text-emerald-accent">
                {fmt(rentCoverage)}/mo ({rentCoveragePct.toFixed(0)}%)
              </span>
            </div>
            <ProgressBar value={rentCoverage} max={investmentMonthly} color="bg-emerald-accent" />

            {isPositivelyGeared && negativeGearing.rentalIncomeTax === 0 ? (
              <div className="flex items-center justify-between text-sm pt-1">
                <span className="font-medium text-emerald-accent">
                  Rent surplus (no income needed)
                </span>
                <span className="font-mono font-bold text-emerald-accent">
                  +{fmt(cashFlow.monthlyRentalIncome - investmentMonthly)}/mo
                </span>
              </div>
            ) : (
              <div className="space-y-1.5 pt-1">
                {!isPositivelyGeared && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Shortfall (pre-tax)</span>
                    <span className="font-mono font-medium text-charcoal">
                      -{fmt(investmentIncomeShorfall)}/mo
                    </span>
                  </div>
                )}
                {negativeGearing.taxSaving > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">
                      Negative gearing tax saving
                      <Tooltip content={`Annual rental loss of ${fmt(negativeGearing.netRentalIncome * -1)} × ${(negativeGearing.marginalTaxRate * 100).toFixed(0)}% marginal rate (higher earner) = ${fmt(negativeGearing.taxSaving)}/yr tax saving`} />
                    </span>
                    <span className="font-mono font-medium text-emerald-accent">
                      +{fmt(negativeGearing.taxSaving / 12)}/mo
                    </span>
                  </div>
                )}
                {negativeGearing.rentalIncomeTax > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">
                      Rental income tax payable
                      <Tooltip content={`Positive rental income of ${fmt(negativeGearing.netRentalIncome)}/yr is taxable at ${(negativeGearing.marginalTaxRate * 100).toFixed(0)}% marginal rate = ${fmt(negativeGearing.rentalIncomeTax)}/yr extra tax`} />
                    </span>
                    <span className="font-mono font-medium text-rose-accent">
                      -{fmt(negativeGearing.rentalIncomeTax / 12)}/mo
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm font-semibold border-t border-whisper pt-1.5">
                  <span className={investmentShortfallAfterTax <= 0 ? 'text-emerald-accent' : 'text-charcoal'}>
                    {investmentShortfallAfterTax <= 0 ? 'Net surplus after tax' : 'Net from income (after tax)'}
                  </span>
                  <span className={`font-mono font-bold ${investmentShortfallAfterTax <= 0 ? 'text-emerald-accent' : 'text-charcoal'}`}>
                    {investmentShortfallAfterTax <= 0
                      ? `+${fmt(Math.abs(cashFlow.netMonthlyCashFlowAfterTax))}/mo`
                      : `${fmt(investmentShortfallAfterTax)}/mo`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Combined income summary */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring' as const, stiffness: 200, damping: 25, delay: 0.12 }}
        className="rounded-2xl border-2 border-whisper bg-ghost p-6"
      >
        <h3 className="text-sm font-semibold text-charcoal uppercase tracking-wide mb-4">
          Total Income Commitment
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PPOR */}
          <div className="space-y-1">
            <p className="text-xs text-muted uppercase tracking-wide">PPOR mortgage</p>
            <p className="font-mono text-xl font-bold text-charcoal">{fmt(pporMonthly)}/mo</p>
            <p className="text-xs text-subtle">Fully from income</p>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center">
            <ArrowRight size={20} className="text-whisper" />
          </div>

          {/* Investment */}
          <div className="space-y-1">
            <p className="text-xs text-muted uppercase tracking-wide">
              Investment (after tax)
            </p>
            {investmentShortfallAfterTax <= 0 ? (
              <>
                <p className="font-mono text-xl font-bold text-emerald-accent">
                  +{fmt(Math.abs(cashFlow.netMonthlyCashFlowAfterTax))}/mo
                </p>
                <p className="text-xs text-subtle">Net surplus — no income needed</p>
              </>
            ) : (
              <>
                <p className="font-mono text-xl font-bold text-charcoal">
                  {fmt(investmentShortfallAfterTax)}/mo
                </p>
                <p className="text-xs text-subtle">
                  {negativeGearing.rentalIncomeTax > 0 ? 'From income incl. rental tax' : 'From income after tax saving'}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-whisper mt-5 pt-5 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              Net monthly income required for both mortgages
              <Tooltip content="PPOR repayment plus the after-tax shortfall on the investment property. This is what you need from your salary each month." />
            </p>
            <p className="font-mono text-3xl font-bold text-charcoal">
              {fmt(totalFromIncomeAfterTax)}/mo
            </p>
            <p className="text-sm text-muted mt-0.5">
              {fmt(totalFromIncomeAfterTax * 12)}/year
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              % of combined net income
            </p>
            <p
              className={`font-mono text-2xl font-bold ${
                incomeCommitmentPct <= 30
                  ? 'text-emerald-accent'
                  : incomeCommitmentPct <= 45
                    ? 'text-amber-accent'
                    : 'text-rose-accent'
              }`}
            >
              {incomeCommitmentPct.toFixed(1)}%
            </p>
            <p className="text-xs text-subtle mt-0.5">
              {incomeCommitmentPct <= 30
                ? 'Comfortable'
                : incomeCommitmentPct <= 45
                  ? 'Manageable'
                  : 'Stretched'}
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
