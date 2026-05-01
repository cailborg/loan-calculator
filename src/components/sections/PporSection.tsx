import { motion } from 'framer-motion'
import { House } from '@phosphor-icons/react'
import type { PporDetails, EquityResult } from '../../types'
import { CurrencyInput } from '../ui/CurrencyInput'
import { PercentageInput } from '../ui/PercentageInput'
import { Tooltip } from '../ui/Tooltip'

interface PporSectionProps {
  ppor: PporDetails
  equityResult: EquityResult | null
  onUpdate: (updates: Partial<PporDetails>) => void
}

export function PporSection({ ppor, equityResult, onUpdate }: PporSectionProps) {
  const formatCurrency = (n: number) =>
    '$' + n.toLocaleString('en-AU', { maximumFractionDigits: 0 })

  const lvrPercent = equityResult ? (equityResult.currentLvr * 100).toFixed(1) : '0.0'
  const lvrColor =
    equityResult && equityResult.currentLvr <= 0.6
      ? 'text-emerald-accent'
      : equityResult && equityResult.currentLvr <= 0.8
        ? 'text-amber-accent'
        : 'text-rose-accent'

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-bg">
          <House size={20} weight="duotone" className="text-blue-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Your Existing Property
          </h2>
          <p className="text-sm text-muted">
            Principal Place of Residence (PPOR)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CurrencyInput
          label="Estimated Property Value"
          value={ppor.propertyValue}
          onChange={(v) => onUpdate({ propertyValue: v })}
          step={10000}
        />
        <CurrencyInput
          label="Outstanding Loan Balance"
          value={ppor.outstandingLoan}
          onChange={(v) => onUpdate({ outstandingLoan: v })}
          step={5000}
        />
        <PercentageInput
          label="Current Interest Rate"
          value={ppor.currentInterestRate}
          onChange={(v) => onUpdate({ currentInterestRate: v })}
        />
      </div>

      {equityResult && equityResult.pporValue > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          className="flex flex-wrap gap-x-8 gap-y-3 pt-4 border-t border-whisper"
        >
          <div>
            <span className="text-xs font-medium text-muted uppercase tracking-wide">
              Current LVR
              <Tooltip content="Loan-to-Value Ratio. The percentage of your property's value that is covered by your loan. Below 80% means you have usable equity." />
            </span>
            <p className={`font-mono text-xl font-semibold ${lvrColor}`}>
              {lvrPercent}%
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted uppercase tracking-wide">
              Usable Equity
              <Tooltip content="The amount you can access from your PPOR without exceeding 80% LVR. This can be used as a deposit for your investment property, avoiding cross-collateralisation." />
            </span>
            <p className="font-mono text-xl font-semibold text-emerald-accent">
              {formatCurrency(equityResult.usableEquity)}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted uppercase tracking-wide">
              Total Equity
            </span>
            <p className="font-mono text-xl font-semibold text-charcoal">
              {formatCurrency(equityResult.pporValue - equityResult.pporLoan)}
            </p>
          </div>
        </motion.div>
      )}
    </section>
  )
}
