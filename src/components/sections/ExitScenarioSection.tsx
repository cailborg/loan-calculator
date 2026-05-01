import { motion } from 'framer-motion'
import { TrendUp, ArrowDown, Info } from '@phosphor-icons/react'
import type { ExitScenarioDetails, CapitalGainsResult } from '../../types'
import { Tooltip } from '../ui/Tooltip'

interface ExitScenarioSectionProps {
  exitScenario: ExitScenarioDetails
  capitalGains: CapitalGainsResult
  purchasePrice: number
  onUpdate: (updates: Partial<ExitScenarioDetails>) => void
}

function fmt(n: number): string {
  return '$' + Math.abs(Math.round(n)).toLocaleString('en-AU')
}

function Row({
  label,
  value,
  valueClass = 'text-charcoal',
  indent = false,
  bold = false,
  tooltip,
  separator = false,
}: {
  label: string
  value: string
  valueClass?: string
  indent?: boolean
  bold?: boolean
  tooltip?: string
  separator?: boolean
}) {
  return (
    <div
      className={`flex items-center justify-between py-2 ${separator ? 'border-t border-whisper mt-1 pt-3' : ''}`}
    >
      <span
        className={`text-sm ${bold ? 'font-semibold text-charcoal' : 'text-muted'} ${indent ? 'pl-3' : ''} flex items-center gap-1`}
      >
        {label}
        {tooltip && <Tooltip content={tooltip} />}
      </span>
      <span className={`font-mono text-sm ${bold ? 'font-bold' : 'font-medium'} ${valueClass}`}>
        {value}
      </span>
    </div>
  )
}

export function ExitScenarioSection({
  exitScenario,
  capitalGains,
  purchasePrice,
  onUpdate,
}: ExitScenarioSectionProps) {
  const { annualGrowthRate, yearsToHold, agentCommissionRate } = exitScenario
  const cg = capitalGains

  const growthPct = (annualGrowthRate * 100).toFixed(1)
  const agentPct = (agentCommissionRate * 100).toFixed(1)
  const returnColor =
    cg.totalEconomicGain > 0
      ? 'text-emerald-accent'
      : cg.totalEconomicGain < 0
        ? 'text-rose-accent'
        : 'text-charcoal'
  const returnSign = cg.totalEconomicGain >= 0 ? '+' : '-'

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-bg">
          <TrendUp size={20} weight="duotone" className="text-emerald-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Exit Scenario
          </h2>
          <p className="text-sm text-muted">
            Projected profit after CGT, selling costs, and loan repayment
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Growth rate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-muted">Annual growth rate</label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={parseFloat(growthPct)}
                onChange={(e) => {
                  const v = parseFloat(e.target.value)
                  if (!isNaN(v)) onUpdate({ annualGrowthRate: Math.max(0, Math.min(0.15, v / 100)) })
                }}
                className="w-16 rounded-lg border border-whisper bg-surface px-2 py-1 font-mono text-sm text-charcoal text-center focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent"
              />
              <span className="text-sm text-muted">%/yr</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={parseFloat(growthPct)}
            onChange={(e) => onUpdate({ annualGrowthRate: parseFloat(e.target.value) / 100 })}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #059669 0%, #059669 ${(annualGrowthRate / 0.15) * 100}%, #e4e4e7 ${(annualGrowthRate / 0.15) * 100}%, #e4e4e7 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-subtle">
            <span>0%</span>
            <span>5% — typical long-run</span>
            <span>15%</span>
          </div>
          <p className="text-xs text-subtle">
            Projected value: <span className="font-mono font-semibold text-charcoal">{fmt(cg.estimatedSalePrice)}</span>
            {' '}vs purchased at <span className="font-mono">{fmt(purchasePrice)}</span>
          </p>
        </div>

        {/* Years to hold */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-muted">Years to hold</label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                value={yearsToHold}
                onChange={(e) => {
                  const v = parseInt(e.target.value)
                  if (!isNaN(v)) onUpdate({ yearsToHold: Math.max(1, Math.min(30, v)) })
                }}
                className="w-16 rounded-lg border border-whisper bg-surface px-2 py-1 font-mono text-sm text-charcoal text-center focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent"
              />
              <span className="text-sm text-muted">yr{yearsToHold !== 1 ? 's' : ''}</span>
            </div>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            step={1}
            value={yearsToHold}
            onChange={(e) => onUpdate({ yearsToHold: parseInt(e.target.value) })}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #059669 0%, #059669 ${((yearsToHold - 1) / 29) * 100}%, #e4e4e7 ${((yearsToHold - 1) / 29) * 100}%, #e4e4e7 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-subtle">
            <span>1 yr</span>
            <span>10 yrs</span>
            <span>30 yrs</span>
          </div>
          <p className="text-xs text-subtle">
            Loan outstanding at sale: <span className="font-mono font-semibold text-charcoal">{fmt(cg.outstandingLoanAtSale)}</span>
          </p>
        </div>
      </div>

      {/* Agent commission (compact inline) */}
      <div className="flex items-center gap-3 text-sm text-muted">
        <span>Agent commission</span>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={0}
            max={5}
            step={0.1}
            value={parseFloat(agentPct)}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              if (!isNaN(v)) onUpdate({ agentCommissionRate: Math.max(0, Math.min(0.05, v / 100)) })
            }}
            className="w-16 rounded-lg border border-whisper bg-surface px-2 py-1 font-mono text-sm text-charcoal text-center focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent"
          />
          <span className="text-muted">% = {fmt(cg.agentFees)}</span>
        </div>
        <span className="text-subtle">+ {fmt(cg.legalFees)} legal</span>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Sale proceeds waterfall */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring' as const, stiffness: 200, damping: 25 }}
          className="rounded-2xl border border-whisper bg-surface p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <ArrowDown size={16} weight="duotone" className="text-muted" />
            <span className="text-sm font-semibold text-charcoal uppercase tracking-wide">
              Sale Proceeds
            </span>
          </div>

          <div className="divide-y divide-whisper/60">
            <Row
              label="Projected sale price"
              value={fmt(cg.estimatedSalePrice)}
              valueClass="text-charcoal"
              bold
              tooltip={`${fmt(purchasePrice)} × (1 + ${growthPct}%)^${yearsToHold} years`}
            />
            <Row
              label={`Agent fees (${agentPct}%)`}
              value={`-${fmt(cg.agentFees)}`}
              valueClass="text-rose-accent"
              indent
            />
            <Row
              label="Legal / conveyancing"
              value={`-${fmt(cg.legalFees)}`}
              valueClass="text-rose-accent"
              indent
            />
            <Row
              label="Loan repayment"
              value={`-${fmt(cg.outstandingLoanAtSale)}`}
              valueClass="text-rose-accent"
              indent
              tooltip="Outstanding investment loan balance at time of sale"
            />
            <Row
              label="Gross equity returned"
              value={cg.grossProceedsAfterCosts >= 0 ? fmt(cg.grossProceedsAfterCosts) : `-${fmt(cg.grossProceedsAfterCosts)}`}
              valueClass={cg.grossProceedsAfterCosts >= 0 ? 'text-charcoal' : 'text-rose-accent'}
              bold
              separator
            />
            {cg.cgtPayable > 0 && (
              <>
                <Row
                  label={`Capital gain (${fmt(cg.capitalGain)})`}
                  value={`${fmt(cg.taxableCapitalGain)} taxable`}
                  valueClass="text-muted"
                  indent
                  tooltip={`50% CGT discount applies (held > 12 months). Taxable gain = ${fmt(cg.capitalGain)} ÷ 2`}
                />
                <Row
                  label={`CGT at ${(cg.marginalTaxRate * 100).toFixed(0)}% marginal rate`}
                  value={`-${fmt(cg.cgtPayable)}`}
                  valueClass="text-rose-accent"
                  indent
                />
              </>
            )}
            {cg.capitalGain < 0 && (
              <Row
                label="Capital loss — no CGT"
                value={`${fmt(cg.capitalGain)} loss`}
                valueClass="text-rose-accent"
                indent
                tooltip="A capital loss can be carried forward to offset future capital gains"
              />
            )}
            <Row
              label="Net proceeds after CGT"
              value={cg.netProceedsAfterCGT >= 0 ? fmt(cg.netProceedsAfterCGT) : `-${fmt(cg.netProceedsAfterCGT)}`}
              valueClass={cg.netProceedsAfterCGT >= 0 ? 'text-emerald-accent' : 'text-rose-accent'}
              bold
              separator
            />
          </div>
        </motion.div>

        {/* Total return summary */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring' as const, stiffness: 200, damping: 25, delay: 0.06 }}
          className="rounded-2xl border border-whisper bg-surface p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Info size={16} weight="duotone" className="text-muted" />
              <span className="text-sm font-semibold text-charcoal uppercase tracking-wide">
                Total Return
              </span>
            </div>

            <div className="divide-y divide-whisper/60">
              <Row
                label="Net sale proceeds"
                value={cg.netProceedsAfterCGT >= 0 ? fmt(cg.netProceedsAfterCGT) : `-${fmt(cg.netProceedsAfterCGT)}`}
                valueClass={cg.netProceedsAfterCGT >= 0 ? 'text-charcoal' : 'text-rose-accent'}
              />
              <Row
                label="Less: initial equity deployed"
                value={`-${fmt(cg.equityDeployed)}`}
                valueClass="text-rose-accent"
                tooltip="Deposit + acquisition costs drawn from your PPOR equity at purchase"
              />
              <Row
                label="Net gain from sale"
                value={`${cg.netGainFromSale >= 0 ? '+' : '-'}${fmt(cg.netGainFromSale)}`}
                valueClass={cg.netGainFromSale >= 0 ? 'text-emerald-accent' : 'text-rose-accent'}
                bold
                separator
              />
              <Row
                label={`Rental cash flows (${yearsToHold} yr${yearsToHold !== 1 ? 's' : ''})`}
                value={`${cg.cumulativeNetCashFlow >= 0 ? '+' : '-'}${fmt(cg.cumulativeNetCashFlow)}`}
                valueClass={cg.cumulativeNetCashFlow >= 0 ? 'text-emerald-accent' : 'text-muted'}
                tooltip={`After-tax monthly cash flow × 12 × ${yearsToHold} years. Negative means you subsidised the property from income; positive means it paid you.`}
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t-2 border-whisper">
            <p className="text-xs text-muted uppercase tracking-wide mb-1">
              Total economic gain
              <Tooltip content="Net sale proceeds minus initial equity, plus (or minus) cumulative rental cash flows over the holding period. Does not account for PPOR loan repayments made during the period." />
            </p>
            <p className={`font-mono text-3xl font-bold ${returnColor}`}>
              {returnSign}{fmt(cg.totalEconomicGain)}
            </p>
            <p className="text-sm text-muted mt-0.5">
              {cg.annualisedReturn >= 0 ? '+' : ''}{cg.annualisedReturn.toFixed(1)}% per year on equity deployed
            </p>
          </div>
        </motion.div>
      </div>

      {/* CGT note */}
      <p className="text-xs text-subtle leading-relaxed flex gap-1.5">
        <span className="shrink-0 mt-0.5 text-muted">
          <Info size={12} weight="bold" />
        </span>
        CGT calculated at {(cg.marginalTaxRate * 100).toFixed(0)}% marginal rate with the 50% discount for assets held &gt;12 months.
        Cost base of {fmt(cg.costBase)} includes purchase price + acquisition costs (stamp duty, conveyancing, inspections).
        Capital improvements and depreciation adjustments are not included — consult your accountant for the actual cost base.
      </p>
    </section>
  )
}
