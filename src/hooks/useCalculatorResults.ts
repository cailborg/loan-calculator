import { useMemo } from 'react'
import type { CalculatorInputs, CalculatorResults } from '../types'
import { calculateAll } from '../calculators'

export function useCalculatorResults(
  inputs: CalculatorInputs
): CalculatorResults | null {
  return useMemo(() => {
    const { ppor, investment } = inputs

    // Basic validation — need at minimum a property value and purchase price
    if (ppor.propertyValue <= 0 && investment.purchasePrice <= 0) {
      return null
    }

    return calculateAll(inputs)
  }, [inputs])
}
