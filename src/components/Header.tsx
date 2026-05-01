import { Calculator } from '@phosphor-icons/react'

export function Header() {
  return (
    <header className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-charcoal">
          <Calculator size={24} weight="duotone" className="text-surface" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-charcoal leading-none">
            Investment Property Calculator
          </h1>
          <p className="text-sm text-muted mt-1">
            Australian equity, serviceability & cash flow analysis
          </p>
        </div>
      </div>
    </header>
  )
}
