import { useCalculatorForm } from '../hooks/useCalculatorForm'
import { useCalculatorResults } from '../hooks/useCalculatorResults'
import { PporSection } from './sections/PporSection'
import { InvestmentSection } from './sections/InvestmentSection'
import { IncomeSection } from './sections/IncomeSection'
import { MortgageBreakdownSection } from './sections/MortgageBreakdownSection'
import { ResultsDashboard } from './sections/ResultsDashboard'
import { SummarySection } from './sections/SummarySection'
import { ExitScenarioSection } from './sections/ExitScenarioSection'

export function Calculator() {
  const {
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
  } = useCalculatorForm()

  const results = useCalculatorResults(inputs)

  return (
    <div className="space-y-10">
      {/* Input sections */}
      <div className="space-y-8">
        <PporSection
          ppor={ppor}
          equityResult={results?.equity ?? null}
          onUpdate={updatePpor}
        />

        <div className="border-t border-whisper" />

        <InvestmentSection
          investment={investment}
          usableEquity={results?.equity.usableEquity ?? 0}
          onUpdate={updateInvestment}
        />

        <div className="border-t border-whisper" />

        <IncomeSection
          income={income}
          onUpdate={updateIncome}
          onUpdateDebts={updateDebts}
        />
      </div>

      {/* Results */}
      {results && (
        <>
          <div className="border-t-2 border-whisper" />

          <MortgageBreakdownSection
            ppor={ppor}
            investment={investment}
            results={results}
          />

          <div className="border-t border-whisper" />

          <ResultsDashboard results={results} />

          <div className="border-t border-whisper" />

          <div className="border-t border-whisper" />

          <ExitScenarioSection
            exitScenario={exitScenario}
            capitalGains={results.capitalGains}
            purchasePrice={investment.purchasePrice}
            onUpdate={updateExitScenario}
          />

          <div className="border-t border-whisper" />

          <SummarySection results={results} />
        </>
      )}
    </div>
  )
}
