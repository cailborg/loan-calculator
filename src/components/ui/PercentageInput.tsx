import { useState, useCallback } from 'react'

interface PercentageInputProps {
  label: string
  value: number // stored as decimal (e.g., 0.065 = 6.5%)
  onChange: (value: number) => void
  helpText?: string
  step?: number
}

export function PercentageInput({
  label,
  value,
  onChange,
  helpText,
  step = 0.01,
}: PercentageInputProps) {
  const [focused, setFocused] = useState(false)
  const [displayValue, setDisplayValue] = useState('')

  const displayPercent = (val: number) => (val * 100).toFixed(2)

  const handleFocus = useCallback(() => {
    setFocused(true)
    setDisplayValue(displayPercent(value))
  }, [value])

  const handleBlur = useCallback(() => {
    setFocused(false)
    const parsed = parseFloat(displayValue)
    if (!isNaN(parsed)) {
      onChange(Math.max(0, Math.min(parsed / 100, 0.25)))
    }
  }, [displayValue, onChange])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDisplayValue(e.target.value)
      const parsed = parseFloat(e.target.value)
      if (!isNaN(parsed)) {
        onChange(Math.max(0, Math.min(parsed / 100, 0.25)))
      }
    },
    [onChange]
  )

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-muted">{label}</label>
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          value={focused ? displayValue : displayPercent(value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          step={step}
          className="w-full rounded-lg border border-whisper bg-surface px-3 py-2.5 pr-8 font-mono text-sm text-charcoal placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent transition-all"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle font-mono text-sm pointer-events-none">
          %
        </span>
      </div>
      {helpText && (
        <span className="text-xs text-subtle">{helpText}</span>
      )}
    </div>
  )
}
