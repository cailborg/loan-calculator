import { useState, useCallback } from 'react'

interface CurrencyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  helpText?: string
  min?: number
  max?: number
  step?: number
}

export function CurrencyInput({
  label,
  value,
  onChange,
  helpText,
  min = 0,
  max,
  step = 1000,
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false)
  const [displayValue, setDisplayValue] = useState('')

  const formatCurrency = (num: number) => {
    if (num === 0) return '$0'
    return '$' + num.toLocaleString('en-AU', { maximumFractionDigits: 0 })
  }

  const handleFocus = useCallback(() => {
    setFocused(true)
    setDisplayValue(value === 0 ? '' : value.toString())
  }, [value])

  const handleBlur = useCallback(() => {
    setFocused(false)
    const parsed = parseFloat(displayValue.replace(/[^0-9.-]/g, ''))
    if (!isNaN(parsed)) {
      onChange(Math.max(min, max ? Math.min(parsed, max) : parsed))
    }
  }, [displayValue, onChange, min, max])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value
      setDisplayValue(raw)
      const parsed = parseFloat(raw.replace(/[^0-9.-]/g, ''))
      if (!isNaN(parsed)) {
        onChange(Math.max(min, max ? Math.min(parsed, max) : parsed))
      }
    },
    [onChange, min, max]
  )

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-muted">{label}</label>
      <div className="relative">
        {!focused && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle font-mono text-sm pointer-events-none">
            $
          </span>
        )}
        <input
          type={focused ? 'text' : 'text'}
          inputMode="numeric"
          value={focused ? displayValue : formatCurrency(value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          step={step}
          className="w-full rounded-lg border border-whisper bg-surface px-3 py-2.5 font-mono text-sm text-charcoal placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent transition-all"
        />
      </div>
      {helpText && (
        <span className="text-xs text-subtle">{helpText}</span>
      )}
    </div>
  )
}
