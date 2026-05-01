import { motion } from 'framer-motion'
import { Warning, Lightbulb } from '@phosphor-icons/react'
import type { CalculatorResults } from '../../types'

interface SummarySectionProps {
  results: CalculatorResults
}

function fmt(n: number): string {
  return '$' + Math.abs(n).toLocaleString('en-AU', { maximumFractionDigits: 0 })
}

export function SummarySection({ results }: SummarySectionProps) {
  const { equity, purchaseCosts, serviceability, cashFlow, warnings, suggestions } =
    results

  const keyMetrics = [
    {
      label: 'Usable Equity',
      value: fmt(equity.usableEquity),
      color: 'text-emerald-accent',
    },
    {
      label: 'Total Upfront Costs',
      value: fmt(purchaseCosts.totalUpfront),
      color: 'text-charcoal',
    },
    {
      label: 'Max Borrowing',
      value: fmt(serviceability.maxBorrowingCapacity),
      color: serviceability.passesServiceability
        ? 'text-emerald-accent'
        : 'text-rose-accent',
    },
    {
      label: 'Net Cash Flow/mo',
      value:
        (cashFlow.netMonthlyCashFlowAfterTax >= 0 ? '' : '-') +
        fmt(cashFlow.netMonthlyCashFlowAfterTax),
      color:
        cashFlow.netMonthlyCashFlowAfterTax >= 0
          ? 'text-emerald-accent'
          : 'text-rose-accent',
    },
  ]

  return (
    <section className="space-y-6">
      {/* Key metrics row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {keyMetrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-whisper bg-surface p-4 text-center"
          >
            <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1">
              {metric.label}
            </p>
            <p className={`font-mono text-lg font-bold ${metric.color}`}>
              {metric.value}
            </p>
          </div>
        ))}
      </motion.div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-2"
        >
          {warnings.map((warning, i) => (
            <div
              key={i}
              className="flex gap-3 items-start p-3 rounded-lg bg-amber-bg border border-amber-light"
            >
              <Warning
                size={16}
                weight="fill"
                className="text-amber-accent mt-0.5 shrink-0"
              />
              <p className="text-sm text-amber-accent/90">{warning}</p>
            </div>
          ))}
        </motion.div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-2"
        >
          {suggestions.map((suggestion, i) => (
            <div
              key={i}
              className="flex gap-3 items-start p-3 rounded-lg bg-blue-bg border border-blue-light"
            >
              <Lightbulb
                size={16}
                weight="fill"
                className="text-blue-accent mt-0.5 shrink-0"
              />
              <p className="text-sm text-blue-accent/90">{suggestion}</p>
            </div>
          ))}
        </motion.div>
      )}
    </section>
  )
}
