export function Footer() {
  return (
    <footer className="border-t border-whisper pt-6 pb-8">
      <div className="space-y-2 text-xs text-subtle leading-relaxed max-w-prose">
        <p>
          <span className="font-medium text-muted">Disclaimer:</span> This
          calculator provides estimates only and does not constitute financial
          advice. Stamp duty, land tax, and LMI figures are approximations based
          on publicly available rate schedules and may differ from actual costs.
        </p>
        <p>
          Always consult a qualified mortgage broker, financial adviser, and
          conveyancer before making property investment decisions. Serviceability
          assessments vary between lenders.
        </p>
        <p className="text-subtle/60">
          Rates and thresholds current as of May 2026. Tax brackets reflect the
          2024-25 Australian financial year (Stage 3 tax cuts applied).
        </p>
      </div>
    </footer>
  )
}
