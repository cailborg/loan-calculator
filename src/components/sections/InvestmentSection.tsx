import { Buildings } from '@phosphor-icons/react'
import { AustralianState, STATE_LABELS } from '../../types'
import type { InvestmentPropertyDetails, LoanType } from '../../types'
import { CurrencyInput } from '../ui/CurrencyInput'
import { PercentageInput } from '../ui/PercentageInput'
import { SelectInput } from '../ui/SelectInput'
import { NumberInput } from '../ui/NumberInput'
import { Tooltip } from '../ui/Tooltip'
import { calculateStampDuty } from '../../data/stampDuty'

interface InvestmentSectionProps {
  investment: InvestmentPropertyDetails
  usableEquity: number
  onUpdate: (updates: Partial<InvestmentPropertyDetails>) => void
}

const stateOptions = Object.values(AustralianState).map((s) => ({
  value: s,
  label: `${s} - ${STATE_LABELS[s]}`,
}))

const loanTypeOptions: { value: LoanType; label: string }[] = [
  { value: 'principal-and-interest', label: 'Principal & Interest' },
  { value: 'interest-only', label: 'Interest Only' },
]

export function InvestmentSection({
  investment,
  usableEquity,
  onUpdate,
}: InvestmentSectionProps) {
  const stampDuty = calculateStampDuty(investment.purchasePrice, investment.state)
  const fmt = (n: number) => '$' + n.toLocaleString('en-AU', { maximumFractionDigits: 0 })

  const depositAmount = Math.round(investment.purchasePrice * (investment.depositPercent / 100))
  const loanAmount = Math.max(0, investment.purchasePrice - depositAmount)
  const lvrAfterDeposit = investment.purchasePrice > 0 ? (loanAmount / investment.purchasePrice) * 100 : 80
  const lmiApplies = lvrAfterDeposit > 80
  const equityNeeded = depositAmount + stampDuty + 2500 + 850 // deposit + upfront costs
  const equityShortfall = Math.max(0, equityNeeded - usableEquity)

  // Max deposit limited by available equity (minus upfront costs)
  const maxDepositFromEquity = Math.max(0, usableEquity - stampDuty - 2500 - 850)
  const maxDepositPercent = investment.purchasePrice > 0
    ? Math.min(40, Math.floor((maxDepositFromEquity / investment.purchasePrice) * 100))
    : 40

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-bg">
          <Buildings size={20} weight="duotone" className="text-emerald-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Investment Property
          </h2>
          <p className="text-sm text-muted">
            Target property details and loan structure
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CurrencyInput
          label="Purchase Price"
          value={investment.purchasePrice}
          onChange={(v) => onUpdate({ purchasePrice: v })}
          step={10000}
        />
        <SelectInput
          label="State / Territory"
          value={investment.state}
          options={stateOptions}
          onChange={(v) => onUpdate({ state: v })}
          helpText={`Stamp duty: ${fmt(stampDuty)}`}
        />
      </div>

      {/* Deposit slider */}
      <div className="rounded-xl border border-whisper bg-ghost p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted flex items-center gap-1">
            Deposit from equity
            <Tooltip content="How much of the purchase price you fund with equity released from your PPOR. The remainder is borrowed as the investment loan. Using exactly 20% avoids LMI and minimises equity drawn." />
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-charcoal">
              {fmt(depositAmount)}
            </span>
            <input
              type="number"
              min={5}
              max={40}
              step={1}
              value={investment.depositPercent}
              onChange={(e) => {
                const v = Math.max(5, Math.min(40, parseInt(e.target.value) || 20))
                onUpdate({ depositPercent: v })
              }}
              className="w-14 rounded-lg border border-whisper bg-surface px-2 py-1 font-mono text-sm text-charcoal text-center focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent"
            />
            <span className="text-sm text-muted">%</span>
          </div>
        </div>

        <div className="relative">
          <input
            type="range"
            min={5}
            max={40}
            step={1}
            value={investment.depositPercent}
            onChange={(e) => onUpdate({ depositPercent: parseInt(e.target.value) })}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, ${lmiApplies ? '#e11d48' : '#059669'} 0%, ${lmiApplies ? '#e11d48' : '#059669'} ${((investment.depositPercent - 5) / 35) * 100}%, #e4e4e7 ${((investment.depositPercent - 5) / 35) * 100}%, #e4e4e7 100%)`,
            }}
          />
          {/* 20% LMI threshold marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-amber-accent rounded pointer-events-none"
            style={{ left: `calc(${((20 - 5) / 35) * 100}% - 1px)` }}
            title="20% — LMI threshold"
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-subtle">5%</span>
          <span className="text-amber-accent font-medium">20% — LMI threshold</span>
          <span className="text-subtle">40%</span>
        </div>

        {/* Context row */}
        <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 border-t border-whisper text-xs">
          <span className="text-muted">
            Investment LVR:{' '}
            <span className={`font-mono font-semibold ${lmiApplies ? 'text-rose-accent' : 'text-emerald-accent'}`}>
              {lvrAfterDeposit.toFixed(0)}%
            </span>
          </span>
          <span className="text-muted">
            Investment loan:{' '}
            <span className="font-mono font-semibold text-charcoal">{fmt(loanAmount)}</span>
          </span>
          <span className="text-muted">
            Equity drawn:{' '}
            <span className={`font-mono font-semibold ${equityShortfall > 0 ? 'text-rose-accent' : 'text-charcoal'}`}>
              {fmt(equityNeeded)}
            </span>
            {usableEquity > 0 && (
              <span className="text-subtle"> of {fmt(usableEquity)} available</span>
            )}
          </span>
          {lmiApplies && (
            <span className="text-rose-accent font-medium">LMI applies</span>
          )}
          {equityShortfall > 0 && (
            <span className="text-rose-accent font-medium">
              {fmt(equityShortfall)} additional savings needed
            </span>
          )}
          {maxDepositPercent < 20 && !lmiApplies && (
            <span className="text-amber-accent font-medium">
              Max from equity: {maxDepositPercent}%
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CurrencyInput
          label="Expected Weekly Rent"
          value={investment.weeklyRent}
          onChange={(v) => onUpdate({ weeklyRent: v })}
          step={10}
          helpText={`${fmt(investment.weeklyRent * 52)}/year`}
        />
        <SelectInput
          label="Loan Type"
          value={investment.loanType}
          options={loanTypeOptions}
          onChange={(v) => onUpdate({ loanType: v })}
        />
        <PercentageInput
          label="Investment Loan Rate"
          value={investment.interestRate}
          onChange={(v) => onUpdate({ interestRate: v })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <NumberInput
          label="Loan Term (years)"
          value={investment.loanTermYears}
          onChange={(v) => onUpdate({ loanTermYears: v })}
          min={1}
          max={30}
        />
        {investment.loanType === 'interest-only' && (
          <NumberInput
            label="Interest Only Period (years)"
            value={investment.interestOnlyPeriodYears}
            onChange={(v) => onUpdate({ interestOnlyPeriodYears: v })}
            min={1}
            max={10}
          />
        )}
        <CurrencyInput
          label="Estimated Land Value (optional)"
          value={investment.estimatedLandValue ?? 0}
          onChange={(v) => onUpdate({ estimatedLandValue: v || null })}
          helpText="Used for land tax calculation. Leave at 0 for auto-estimate."
          step={10000}
        />
      </div>
    </section>
  )
}
