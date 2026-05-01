import { useState } from 'react'
import { Wallet, CaretDown, CaretUp } from '@phosphor-icons/react'
import type { IncomeDetails, ExistingDebts } from '../../types'
import { CurrencyInput } from '../ui/CurrencyInput'
import { NumberInput } from '../ui/NumberInput'
import { Tooltip } from '../ui/Tooltip'

interface IncomeSectionProps {
  income: IncomeDetails
  onUpdate: (updates: Partial<IncomeDetails>) => void
  onUpdateDebts: (updates: Partial<ExistingDebts>) => void
}

export function IncomeSection({
  income,
  onUpdate,
  onUpdateDebts,
}: IncomeSectionProps) {
  const [showDebts, setShowDebts] = useState(false)

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-bg">
          <Wallet size={20} weight="duotone" className="text-amber-accent" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-charcoal">
            Income & Expenses
          </h2>
          <p className="text-sm text-muted">
            Combined household income for serviceability assessment
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CurrencyInput
          label="Applicant 1 - Gross Annual Income"
          value={income.applicant1Income}
          onChange={(v) => onUpdate({ applicant1Income: v })}
          step={5000}
        />
        <CurrencyInput
          label="Applicant 2 - Gross Annual Income"
          value={income.applicant2Income}
          onChange={(v) => onUpdate({ applicant2Income: v })}
          helpText="Leave at 0 if single applicant"
          step={5000}
        />
        <CurrencyInput
          label="Other Income (annual)"
          value={income.otherIncome}
          onChange={(v) => onUpdate({ otherIncome: v })}
          helpText="Dividends, side income, etc."
          step={1000}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NumberInput
          label="Number of Dependants"
          value={income.dependants}
          onChange={(v) => onUpdate({ dependants: v })}
          min={0}
          max={10}
        />
        <CurrencyInput
          label="Monthly Living Expenses"
          value={income.livingExpenses}
          onChange={(v) => onUpdate({ livingExpenses: v })}
          step={100}
          helpText="Banks use the higher of your declared expenses or HEM benchmark"
        />
      </div>

      {/* Debts accordion */}
      <div className="border border-whisper rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDebts(!showDebts)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted hover:bg-ghost transition-colors"
        >
          <span className="flex items-center gap-2">
            Existing Debts & Commitments
            <Tooltip content="Banks assess your existing debts when calculating serviceability. Credit cards are assessed at 3.8% of the total limit per month, regardless of your current balance." />
          </span>
          {showDebts ? <CaretUp size={16} /> : <CaretDown size={16} />}
        </button>

        {showDebts && (
          <div className="px-4 pb-4 pt-1 space-y-4 border-t border-whisper">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CurrencyInput
                label="Total Credit Card Limits"
                value={income.existingDebts.creditCardLimits}
                onChange={(v) => onUpdateDebts({ creditCardLimits: v })}
                helpText="Total limits across all cards"
                step={1000}
              />
              <CurrencyInput
                label="Car Loan Balance (annual repayments)"
                value={income.existingDebts.carLoans}
                onChange={(v) => onUpdateDebts({ carLoans: v })}
                step={1000}
              />
              <CurrencyInput
                label="Applicant 1 HECS/HELP Balance"
                value={income.existingDebts.hecsDebt1}
                onChange={(v) => onUpdateDebts({ hecsDebt1: v })}
                step={1000}
              />
              <CurrencyInput
                label="Applicant 2 HECS/HELP Balance"
                value={income.existingDebts.hecsDebt2}
                onChange={(v) => onUpdateDebts({ hecsDebt2: v })}
                step={1000}
              />
              <CurrencyInput
                label="Other Loan Repayments (annual)"
                value={income.existingDebts.otherLoans}
                onChange={(v) => onUpdateDebts({ otherLoans: v })}
                helpText="Personal loans, buy now pay later, etc."
                step={1000}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
