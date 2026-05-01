import { useState } from 'react'
import { Info } from '@phosphor-icons/react'

interface TooltipProps {
  content: string
}

export function Tooltip({ content }: TooltipProps) {
  const [visible, setVisible] = useState(false)

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onClick={() => setVisible((v) => !v)}
        className="text-subtle hover:text-muted transition-colors ml-1 cursor-help"
        aria-label="More information"
      >
        <Info size={14} weight="fill" />
      </button>
      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 rounded-lg bg-charcoal text-surface text-xs leading-relaxed p-3 shadow-lg z-20">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-charcoal" />
        </div>
      )}
    </span>
  )
}
