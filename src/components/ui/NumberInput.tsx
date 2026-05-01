interface NumberInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  helpText?: string
  min?: number
  max?: number
  step?: number
}

export function NumberInput({
  label,
  value,
  onChange,
  helpText,
  min = 0,
  max,
  step = 1,
}: NumberInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-muted">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10)
          if (!isNaN(parsed)) {
            onChange(Math.max(min, max !== undefined ? Math.min(parsed, max) : parsed))
          }
        }}
        min={min}
        max={max}
        step={step}
        className="w-full rounded-lg border border-whisper bg-surface px-3 py-2.5 font-mono text-sm text-charcoal placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-emerald-accent/20 focus:border-emerald-accent transition-all"
      />
      {helpText && (
        <span className="text-xs text-subtle">{helpText}</span>
      )}
    </div>
  )
}
